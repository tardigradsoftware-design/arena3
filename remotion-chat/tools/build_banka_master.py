"""Build a single sample-accurate 48 kHz master WAV for the Banka Sirri short.

Decodes each per-line MP3 with FFmpeg (the same decoder Remotion uses), trims
leading/trailing silence on PCM samples, tightens overly long mid-sentence TTS
pauses, loudness-normalizes each turn, and lays every turn onto one timeline so
Remotion only ever plays ONE <Audio> element (no mid-playback mount/seek stalls).
"""

import json
import math
import shutil
import subprocess
import tempfile
import wave
from pathlib import Path

import miniaudio
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
STORY_PATH = ROOT / "remotion-chat/src/banka-story.json"
OUT_WAV = ROOT / "public/audio/banka/banka-master.wav"
OUT_WAV_REMOTION = ROOT / "remotion-chat/public/audio/banka/banka-master.wav"

SR = 48000
FPS = 30
VOICE_DELAY_SEC = 0.20  # bubble + subtle pop land first, voice starts 6 frames later
LEAD_IN_SEC = 0.80
TAIL_SEC = 1.40

# Turn-taking gaps AFTER the previous speaker finishes (seconds).
GAPS_AFTER = {
    "b01": 0.38,
    "b02": 0.34,
    "b03": 0.26,  # Mert jumps in shocked
    "b04": 0.38,
    "b05": 0.36,
    "b06": 0.26,  # proud quick "Hepsi."
    "b07": 0.30,
    "b08": 0.55,  # comedic beat before the reveal
}


def decode_48k(src: Path, dst: Path) -> np.ndarray:
    if src.suffix.lower() == ".wav":
        dec = miniaudio.decode_file(str(src), output_format=miniaudio.SampleFormat.SIGNED16, nchannels=1, sample_rate=SR)
        return np.frombuffer(dec.samples, dtype=np.int16).astype(np.float32) / 32768.0
    ffmpeg = shutil.which("ffmpeg")
    cmd = [ffmpeg, "-nostdin"] if ffmpeg else ["npx", "--yes", "remotion", "ffmpeg"]
    args = [*cmd, "-y", "-v", "error", "-i", str(src), "-vn", "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", str(dst)]
    last_err = ""
    for attempt in range(3):
        proc = subprocess.run(args, cwd=ROOT, stdin=subprocess.DEVNULL, capture_output=True, text=True)
        if proc.returncode == 0 and dst.exists():
            break
        last_err = proc.stderr
    else:
        raise RuntimeError(f"FFmpeg failed for {src}: {last_err}")
    with wave.open(str(dst), "rb") as wf:
        return np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0


def rms_envelope(x: np.ndarray, win_ms: float = 5.0) -> tuple[np.ndarray, int]:
    win = int(SR * win_ms / 1000.0)
    n = len(x) // win
    trimmed = x[: n * win].reshape(n, win)
    return np.sqrt(np.mean(trimmed**2, axis=1) + 1e-12), win


def cosine_fade(x: np.ndarray, fade_in_ms: float = 6.0, fade_out_ms: float = 10.0) -> np.ndarray:
    y = x.copy()
    fi = min(len(y) // 2, int(SR * fade_in_ms / 1000.0))
    fo = min(len(y) // 2, int(SR * fade_out_ms / 1000.0))
    if fi > 0:
        y[:fi] *= 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, fi))
    if fo > 0:
        y[-fo:] *= 0.5 - 0.5 * np.cos(np.linspace(np.pi, 0, fo))
    return y


def clean_clip(raw: np.ndarray, msg_id: str) -> np.ndarray:
    env, win = rms_envelope(raw, 5.0)
    p95 = float(np.percentile(env, 95))
    thr = max(0.0025, p95 * 0.04)  # ~-52 dB floor or 4% of speech level: keeps soft S/H onsets
    active = np.where(env > thr)[0]
    if len(active) == 0:
        return raw
    first_s = active[0] * win / SR
    last_s = min(len(raw) / SR, (active[-1] + 1) * win / SR)
    pre = 0.07
    post = 0.12
    start_idx = max(0, int((first_s - pre) * SR))
    end_idx = min(len(raw), int((last_s + post) * SR))
    clip = raw[start_idx:end_idx]

    # Tighten unnatural TTS sentence pauses (> 300 ms of near-silence) to ~220 ms.
    max_gap = 0.36 if msg_id == "b09" else 0.30  # keep comedic hesitation in "Yok..."
    target_gap = 0.26 if msg_id == "b09" else 0.22
    gap_win = int(0.01 * SR)
    while True:
        g_env, gw = rms_envelope(clip, 10.0)
        quiet = g_env < max(0.0020, p95 * 0.03)
        # find quiet runs fully inside speech (away from pre/post roll)
        runs = []
        run_start = None
        for i, q in enumerate(quiet):
            if q and run_start is None:
                run_start = i
            elif not q and run_start is not None:
                runs.append((run_start, i))
                run_start = None
        if run_start is not None:
            runs.append((run_start, len(quiet)))
        tightened = False
        for a, b in runs:
            a_s, b_s = a * gw / SR, b * gw / SR
            dur = b_s - a_s
            if dur > max_gap and a_s > pre * 0.8 and b_s < len(clip) / SR - post * 0.8:
                # cut out the middle of the silence, crossfade 12 ms at zero energy
                mid_s = (a_s + b_s) / 2.0
                remove = dur - target_gap
                cut_a = int((mid_s - remove / 2.0) * SR)
                cut_b = int((mid_s + remove / 2.0) * SR)
                xf = int(0.012 * SR)
                left = clip[: cut_a + xf]
                right = clip[cut_b - xf :]
                n = min(xf, len(left), len(right))
                blend = (
                    left[-n:] * (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, n)))
                    + right[:n] * (0.5 - 0.5 * np.cos(np.linspace(0, np.pi, n)))
                )
                clip = np.concatenate([left[:-n], blend, right[n:]])
                tightened = True
                break
        if not tightened:
            break

    clip = cosine_fade(clip)

    # Loudness-normalize active speech to ~0.095 RMS, peak ceiling -1.9 dBFS (0.80).
    c_env, _ = rms_envelope(clip, 20.0)
    speech_rms = float(np.sqrt(np.mean(c_env[c_env > 0.015] ** 2))) if np.any(c_env > 0.015) else 0.08
    gain = min(0.095 / max(speech_rms, 1e-4), 0.80 / max(float(np.max(np.abs(clip))), 1e-4))
    return clip * gain


def main() -> None:
    story = json.loads(STORY_PATH.read_text(encoding="utf-8"))
    messages = story["messages"]

    with tempfile.TemporaryDirectory() as tmpdir:
        cleaned = []
        for m in messages:
            src = ROOT / "public" / m["audio"]
            raw = decode_48k(src, Path(tmpdir) / f"{m['id']}.wav")
            clip = clean_clip(raw, m["id"])
            cleaned.append(clip)
            print(f"{m['id']}: {len(raw)/SR:.2f}s -> {len(clip)/SR:.2f}s (peak {np.max(np.abs(clip)):.2f})")

    total_est = LEAD_IN_SEC + sum(len(c) / SR + VOICE_DELAY_SEC for c in cleaned) + sum(GAPS_AFTER.values()) + TAIL_SEC + 1.0
    master = np.zeros(int(total_est * SR), dtype=np.float32)

    pops = {
        "out": decode_48k(ROOT / "public/audio/soft-send.wav", Path(tmpdir) / "pop-out.wav") * 0.25,
        "in": decode_48k(ROOT / "public/audio/soft-receive.wav", Path(tmpdir) / "pop-in.wav") * 0.25,
    }

    bubble_sec = LEAD_IN_SEC
    timeline_report = []
    for m, clip in zip(messages, cleaned):
        frame = round(bubble_sec * FPS)
        exact_bubble_sec = frame / FPS
        voice_sec = exact_bubble_sec + VOICE_DELAY_SEC
        idx = int(round(voice_sec * SR))
        master[idx : idx + len(clip)] += clip
        pop = pops[m["side"]]
        p_idx = int(round(exact_bubble_sec * SR))
        master[p_idx : p_idx + len(pop)] += pop
        m["startFrame"] = frame
        m["voiceStartSec"] = round(voice_sec, 4)
        m["voiceDurationSec"] = round(len(clip) / SR, 4)
        m.pop("audioStartFrom", None)
        end_sec = voice_sec + len(clip) / SR
        timeline_report.append((m["id"], exact_bubble_sec, voice_sec, end_sec))
        bubble_sec = end_sec + GAPS_AFTER.get(m["id"], 0.38)

    duration_frames = math.ceil((timeline_report[-1][3] + TAIL_SEC) * FPS)
    total_samples = duration_frames * SR // FPS
    master = master[:total_samples]

    # Gentle safety ceiling; verify no clipping.
    peak = float(np.max(np.abs(master)))
    if peak > 0.92:
        master *= 0.92 / peak
    pcm16 = np.clip(np.round(master * 32767.0), -32768, 32767).astype(np.int16)

    for out in (OUT_WAV, OUT_WAV_REMOTION):
        out.parent.mkdir(parents=True, exist_ok=True)
        with wave.open(str(out), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(SR)
            wf.writeframes(pcm16.tobytes())

    story["durationInFrames"] = duration_frames
    story["masterAudio"] = "audio/banka/banka-master.wav"
    story["masterAudioIncludesUi"] = True
    STORY_PATH.write_text(json.dumps(story, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print("\nTimeline (bubble -> voice .. end):")
    for mid, b, v, e in timeline_report:
        print(f"  {mid}: frame {round(b*FPS):3d} ({b:5.2f}s) -> voice {v:5.2f}s .. {e:5.2f}s")
    print(f"\nMaster: {OUT_WAV} | {total_samples/SR:.3f}s | {duration_frames} frames | peak {float(np.max(np.abs(master))):.3f}")


if __name__ == "__main__":
    main()
