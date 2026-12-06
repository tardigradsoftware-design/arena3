"""Split a multi-line TTS take at silence boundaries into sample-accurate 48 kHz WAV clips."""
import sys
import wave
from pathlib import Path

import miniaudio
import numpy as np

SR = 48000


def rms_env(x: np.ndarray, ms: float = 10.0) -> tuple[np.ndarray, int]:
    w = int(SR * ms / 1000)
    n = len(x) // w
    return np.sqrt(np.mean(x[: n * w].reshape(n, w) ** 2, axis=1) + 1e-12), w


def main() -> None:
    src = Path(sys.argv[1])
    expected = sys.argv[2:]
    dec = miniaudio.decode_file(str(src), output_format=miniaudio.SampleFormat.SIGNED16, nchannels=1, sample_rate=SR)
    x = np.frombuffer(dec.samples, dtype=np.int16).astype(np.float32) / 32768.0
    env, w = rms_env(x, 5.0)
    p95 = float(np.percentile(env, 95))
    active = np.where(env > max(0.0025, p95 * 0.04))[0]
    x = x[max(0, int(active[0] * w - 0.05 * SR)) : min(len(x), int((active[-1] + 1) * w + 0.05 * SR))]

    g, gw = rms_env(x, 10.0)
    quiet = g < max(0.0025, p95 * 0.035)
    runs, s = [], None
    for i, q in enumerate(quiet):
        if q and s is None:
            s = i
        elif not q and s is not None:
            runs.append((s * gw / SR, i * gw / SR))
            s = None
    if s is not None:
        runs.append((s * gw / SR, len(quiet) * gw / SR))

    chosen = None
    for min_gap in (0.48, 0.42, 0.55, 0.62, 0.36, 0.30, 0.70):
        mids = [(a + b) / 2 for a, b in runs if b - a >= min_gap and a > 0.15 and b < len(x) / SR - 0.15]
        if len(mids) == len(expected) - 1:
            chosen = (min_gap, mids)
            break
    if chosen is None:
        cand = [(round(a, 2), round(b - a, 2)) for a, b in runs if b - a >= 0.22]
        raise SystemExit(f"Could not split {src} into {len(expected)} parts. Silence runs (start, dur): {cand}")

    min_gap, mids = chosen
    cuts = [0.0, *mids, len(x) / SR]
    print(f"{src.name}: gap>={min_gap:.2f}s -> {len(expected)} parts")
    for i, label in enumerate(expected):
        seg = x[int(cuts[i] * SR) : int(cuts[i + 1] * SR)]
        if len(seg) / SR < 0.6:
            raise SystemExit(f"Part {label} too short ({len(seg)/SR:.2f}s)")
        out = src.parent / f"{label}.wav"
        pcm = np.clip(np.round(seg * 32767.0), -32768, 32767).astype(np.int16)
        with wave.open(str(out), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(SR)
            wf.writeframes(pcm.tobytes())
        print(f"  {label}: {len(seg)/SR:.2f}s")


if __name__ == "__main__":
    main()
