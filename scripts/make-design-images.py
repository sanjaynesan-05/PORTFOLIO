"""
Regenerate the optimised design images used by the site.

Run after adding/replacing a file in src/assets/designs/ (e.g. 15.webp):
    python scripts/make-design-images.py

Creates:
  src/assets/designs/thumbs/N.webp  - 640px wide, for tiles & gallery grid
  src/assets/designs/large/N.webp   - max 2400px, for the full-screen viewer
The original file is kept untouched and used for downloads.
Requires Pillow:  pip install pillow
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / "src" / "assets" / "designs"


def save(im, size, dest, quality):
    w, h = im.size
    scale = min(1, size(w, h))
    out = im.resize((int(w * scale), int(h * scale)), Image.LANCZOS) if scale < 1 else im.copy()
    dest.parent.mkdir(parents=True, exist_ok=True)
    out.save(dest, "WEBP", quality=quality, method=6)


for src in sorted(ROOT.glob("*.webp")):
    im = Image.open(src)
    im.load()
    save(im, lambda w, h: 640 / w, ROOT / "thumbs" / src.name, 78)
    save(im, lambda w, h: 2400 / max(w, h), ROOT / "large" / src.name, 85)
    print("ok", src.name)
