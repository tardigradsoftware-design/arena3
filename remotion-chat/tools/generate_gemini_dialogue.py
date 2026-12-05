import base64
import getpass
import json
import os
import sys
import wave
from pathlib import Path

from google import genai

ROOT = Path(__file__).resolve().parents[2]
STORY = ROOT / "remotion-chat/src/phone-story.json"
OUT = ROOT / "remotion-chat/out/gemini/mert-ali-dialogue.wav"

STYLES = {
    "Mert": (
        "Natural conversational Turkish from Istanbul; a young man talking to his close friend "
        "late at night, initially worried and confused, then awkward and embarrassed at the "
        "final revelation about his mother. Understated, warm and natural, not theatrical."
    ),
    "Ali": (
        "Natural conversational Turkish from Istanbul; a young man replying to his close friend "
        "casually, sleepy at first, then curious and surprised. Keep 'Ne var?' and 'Eee, sonra?' "
        "short and natural. Understated, not theatrical."
    ),
}


def get_api_key() -> str:
    api_key = os.environ.get("GEMINI_API_KEY")
    if api_key:
        return api_key.strip()
    if not sys.stdin.isatty():
        raise SystemExit(
            "GEMINI_API_KEY environment variable is not set. "
            "Add it under repository Settings -> Secrets and variables -> Actions."
        )
    api_key = getpass.getpass("Gemini API key (hidden): ").strip()
    if not api_key:
        raise SystemExit("No API key entered.")
    return api_key


def decode_audio(result) -> tuple[bytes, str, int | None, int | None]:
    if getattr(result, "status", None) == "failed" or getattr(result, "errors", None):
        raise RuntimeError(f"Gemini TTS failed: {result.errors}")
    audio = getattr(result, "output_audio", None)
    if audio is None or not audio.data:
        raise RuntimeError(f"Gemini TTS returned no audio output (status={result.status}).")
    raw = audio.data
    data = base64.b64decode(raw) if isinstance(raw, str) else bytes(raw)
    return data, audio.mime_type or "audio/wav", audio.sample_rate, audio.channels


def save_wav(path: Path, data: bytes, mime_type: str, sample_rate: int | None, channels: int | None) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    if mime_type in {"audio/l16", "audio/pcm"} or not data.startswith(b"RIFF"):
        rate = sample_rate or 24000
        ch = channels or 1
        with wave.open(str(path), "wb") as wav_file:
            wav_file.setnchannels(ch)
            wav_file.setsampwidth(2)  # 16-bit PCM
            wav_file.setframerate(rate)
            wav_file.writeframes(data)
    else:
        path.write_bytes(data)


def main() -> None:
    api_key = get_api_key()
    story = json.loads(STORY.read_text(encoding="utf-8"))
    content = []
    for message in story["messages"]:
        speaker = message["sender"]
        content.append({
            "type": "text",
            "text": message["text"],
            "annotations": [{
                "type": "speech_metadata",
                "speaker": speaker,
                "style": STYLES[speaker],
            }],
        })

    client = genai.Client(api_key=api_key, http_options={"api_version": "v1beta"})
    result = client.interactions.create(
        model="gemini-3.8-flash-tts",
        input=[{"type": "user_input", "content": content}],
        response_format={"type": "audio", "mime_type": "audio/wav"},
        generation_config={
            "speech_config": {
                "speakers": [
                    {"speaker": "Mert", "voice": "Charon", "language": "tr-TR"},
                    {"speaker": "Ali", "voice": "Puck", "language": "tr-TR"},
                ]
            }
        },
    )

    data, mime_type, sample_rate, channels = decode_audio(result)
    save_wav(OUT, data, mime_type, sample_rate, channels)
    print(f"Saved full two-speaker Turkish dialogue: {OUT} ({mime_type}, {len(data)} bytes)")


if __name__ == "__main__":
    main()
