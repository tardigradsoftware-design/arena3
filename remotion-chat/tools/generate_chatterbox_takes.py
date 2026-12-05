import json
import os
from pathlib import Path

import torch
import torchaudio
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

ROOT = Path(__file__).resolve().parents[2]
STORY = ROOT / "remotion-chat/src/phone-story.json"
AUDIO = ROOT / "remotion-chat/public/audio"
OUT = ROOT / "remotion-chat/out/chatterbox"


def character_take(messages):
    # Preserve each original line; periods give the model natural turn-sized pauses.
    parts = []
    for message in messages:
        line = message["text"].strip()
        if line and line[-1] not in ".!?…":
            line += "."
        parts.append(line)
    return " ".join(parts)


def main():
    torch.set_num_threads(min(4, os.cpu_count() or 1))
    story = json.loads(STORY.read_text(encoding="utf-8"))
    messages = story["messages"]
    OUT.mkdir(parents=True, exist_ok=True)

    model = ChatterboxMultilingualTTS.from_pretrained(device="cpu", t3_model="v3")
    references = {
        "Mert": AUDIO / "phone-mert-full.mp3",
        "Ali": AUDIO / "phone-ali-full.mp3",
    }

    for name in ("Mert", "Ali"):
        lines = [m for m in messages if m["sender"] == name]
        text = character_take(lines)
        print(f"Generating one continuous Turkish take for {name} ({len(text)} chars)", flush=True)
        wav = model.generate(
            text,
            language_id="tr",
            audio_prompt_path=str(references[name]),
            exaggeration=0.5,
            cfg_weight=0.45,
            temperature=0.75,
        )
        target = OUT / f"{name.lower()}-chatterbox-v3.wav"
        torchaudio.save(str(target), wav.detach().cpu(), model.sr)
        print(f"Saved {target}", flush=True)


if __name__ == "__main__":
    main()
