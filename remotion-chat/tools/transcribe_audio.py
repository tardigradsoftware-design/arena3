#!/usr/bin/env python3
"""Turkish Whisper transcription with word-level timestamps for audio edit checks."""
import argparse
import json
from pathlib import Path
from faster_whisper import WhisperModel


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('audio', nargs='+', help='audio paths')
    parser.add_argument('--model', default='small')
    parser.add_argument('--output', default='audio/transcripts.json')
    args = parser.parse_args()
    model = WhisperModel(args.model, device='cpu', compute_type='int8')
    result = {}
    for filename in args.audio:
        segments, info = model.transcribe(
            filename,
            language='tr',
            beam_size=5,
            word_timestamps=True,
            vad_filter=False,
            condition_on_previous_text=False,
        )
        rows = []
        for seg in segments:
            rows.append({
                'start': round(seg.start, 3),
                'end': round(seg.end, 3),
                'text': seg.text.strip(),
                'words': [
                    {'start': round(w.start, 3), 'end': round(w.end, 3), 'word': w.word.strip()}
                    for w in (seg.words or [])
                ],
            })
        result[str(filename)] = {
            'language': info.language,
            'duration': round(info.duration, 3),
            'segments': rows,
        }
    out = Path(args.output)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
    print(out)


if __name__ == '__main__':
    main()
