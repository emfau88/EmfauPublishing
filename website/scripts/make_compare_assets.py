#!/usr/bin/env python3
"""Before/after images for the website: Wellcome library scan (left) | this edition (right).

Usage: python3 scripts/make_compare_assets.py <book-preview-dir>
<book-preview-dir> = Agent 03's preview folder (title-page.webp, plate-02.webp, before-after-C154_3way-none.webp).
Left halves come from the Wellcome scans in src/assets/preview (Public Domain Mark).
Labels are NOT burned into the images; captions in the page say which side is which.
Also copies the approved interior previews into src/assets/edition/.
"""
import shutil, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src/assets/edition"
SRC_SCANS = ROOT / "src/assets/preview"
PAGES = ["title-page.webp", "introduction-p3.webp", "plate-02.webp", "plate-09.webp", "plate-15-mystical-alphabets.webp"]


def pair(left, right, out, h=1100, gap=24, bg=(232, 226, 214)):
    l = left.resize((round(h * left.width / left.height), h), Image.LANCZOS)
    r = right.resize((round(h * right.width / right.height), h), Image.LANCZOS)
    im = Image.new("RGB", (l.width + r.width + gap * 3, h + gap * 2), bg)
    im.paste(l, (gap, gap)); im.paste(r, (l.width + gap * 2, gap))
    im.save(out, "WEBP", quality=84, method=6)
    print(out.name, im.size)


def main(prev):
    prev = Path(prev)
    OUT.mkdir(parents=True, exist_ok=True)
    for n in PAGES:
        shutil.copyfile(prev / n, OUT / n)
    pair(Image.open(SRC_SCANS / "title-page.webp").convert("RGB"), Image.open(prev / "title-page.webp").convert("RGB"), OUT / "compare-title-page.webp")
    # No plate comparison: the plates are printed ~19% smaller to fit the safe area, so a
    # side-by-side page view would mislead about size rather than show the cleaning.
    three = Image.open(prev / "before-after-C154_3way-none.webp").convert("RGB")
    w = three.width // 3
    pair(three.crop((8, 8, w - 8, three.height - 8)), three.crop((2 * w + 8, 8, three.width - 8, three.height - 8)), OUT / "compare-page-114.webp")


if __name__ == "__main__":
    main(sys.argv[1])
