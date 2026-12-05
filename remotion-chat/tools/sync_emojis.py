"""Download only the Twemoji SVGs used in story JSONs (via allowed GitHub API)."""

import base64
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
EMOJI_RE = re.compile(
    r"[\U0001F300-\U0001FAFF\u2600-\u26FF\u2700-\u27BF][\uFE0E\uFE0F]?"
    r"(?:\u200D[\U0001F300-\U0001FAFF\u2600-\u26FF\u2700-\u27BF][\uFE0E\uFE0F]?)*"
)


def code_point(token: str) -> str:
    return "-".join(f"{ord(c):x}" for c in token if c not in ("\ufe0f", "\ufe0e"))


def main() -> None:
    tokens = {"💬"}  # used by the safe-zone preview overlay
    for path in sorted((ROOT / "remotion-chat/src").glob("*-story.json")):
        story = json.loads(path.read_text(encoding="utf-8"))
        for m in story.get("messages", []):
            tokens.update(EMOJI_RE.findall(m.get("text", "")))

    for base in (ROOT / "public/assets/emoji", ROOT / "remotion-chat/public/assets/emoji"):
        base.mkdir(parents=True, exist_ok=True)

    for tok in sorted(tokens):
        cp = code_point(tok)
        dst = ROOT / f"public/assets/emoji/{cp}.svg"
        if not dst.exists():
            raw = subprocess.run(
                ["gh", "api", f"repos/jdecked/twemoji/contents/assets/svg/{cp}.svg", "--jq", ".content"],
                check=True, capture_output=True, text=True,
            ).stdout
            dst.write_bytes(base64.b64decode(raw))
            print(f"Downloaded {tok} -> {cp}.svg")
        (ROOT / f"remotion-chat/public/assets/emoji/{cp}.svg").write_bytes(dst.read_bytes())


if __name__ == "__main__":
    main()
