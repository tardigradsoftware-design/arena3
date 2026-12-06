"""Build wallpapers.json from catalog entries whose optimized JPEG exists, and emit tiny thumbs."""
import json
import shutil
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SRC_DIR = ROOT / "public/assets/wallpapers"
THUMB_DIR = SRC_DIR / "thumbs"
CATALOG = json.loads((ROOT / "remotion-chat/src/wallpapers.catalog.json").read_text(encoding="utf-8"))


def main() -> None:
    SRC_DIR.mkdir(parents=True, exist_ok=True)
    THUMB_DIR.mkdir(parents=True, exist_ok=True)
    available = []
    for item in CATALOG:
        jpg = SRC_DIR / f"{item['id']}.jpg"
        if not jpg.exists():
            continue
        with Image.open(jpg) as im:
            im = im.convert("RGB")
            # Normalize to exact 720x1280 (center-crop 9:16) and reasonable size for mobile Pages.
            w, h = im.size
            target_ratio = 720 / 1280
            if w / h > target_ratio:
                nw = int(h * target_ratio)
                im = im.crop(((w - nw) // 2, 0, (w + nw) // 2, h))
            elif w / h < target_ratio:
                nh = int(w / target_ratio)
                im = im.crop((0, (h - nh) // 2, w, (h + nh) // 2))
            if im.size != (720, 1280):
                im = im.resize((720, 1280), Image.Resampling.LANCZOS)
            im.save(jpg, "JPEG", quality=82, optimize=True, progressive=True)
            th = im.resize((108, 192), Image.Resampling.LANCZOS)
            th.save(THUMB_DIR / f"{item['id']}.jpg", "JPEG", quality=76, optimize=True)
        available.append({
            **item,
            "src": f"assets/wallpapers/{item['id']}.jpg",
            "thumb": f"assets/wallpapers/thumbs/{item['id']}.jpg",
        })

    manifest = ROOT / "remotion-chat/src/wallpapers.json"
    manifest.write_text(json.dumps(available, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    dst = ROOT / "remotion-chat/public/assets/wallpapers"
    if dst.exists():
        shutil.rmtree(dst)
    shutil.copytree(SRC_DIR, dst)
    print(f"Wallpapers ready: {len(available)}/{len(CATALOG)}")


if __name__ == "__main__":
    main()
