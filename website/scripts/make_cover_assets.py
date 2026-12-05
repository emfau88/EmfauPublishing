#!/usr/bin/env python3
"""Web assets from Agent 03's cover preview (digital artwork, not a photo).

Usage: python3 scripts/make_cover_assets.py <cover-preview-front.png>
Writes src/assets/cover/key-of-solomon-1889-{front,front-540}.webp and -og.jpg (1200x630).
The OG image carries no brand name, so a rename does not require regenerating it.
Needs Pillow and the EB Garamond TTFs in ../book/pipeline/fonts.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src/assets/cover"
FONTS = ROOT.parent / "book/pipeline/fonts"


def main(src):
    OUT.mkdir(parents=True, exist_ok=True)
    f = Image.open(src).convert("RGB")
    f.save(OUT / "key-of-solomon-1889-front.webp", "WEBP", quality=86, method=6)
    f.resize((540, round(540 * f.height / f.width)), Image.LANCZOS).save(OUT / "key-of-solomon-1889-front-540.webp", "WEBP", quality=84, method=6)
    bg = f.getpixel((10, 10))
    og = Image.new("RGB", (1200, 630), bg)
    h = 560
    c = f.resize((round(h * f.width / f.height), h), Image.LANCZOS)
    og.paste(c, (70, 35))
    d = ImageDraw.Draw(og)
    d.rectangle((69, 34, 70 + c.width, 35 + h), outline=(58, 54, 48))
    reg, ita = str(FONTS / "EBGaramond[wght].ttf"), str(FONTS / "EBGaramond-Italic[wght].ttf")
    x, gold, paper = 70 + c.width + 60, (196, 164, 106), (244, 239, 230)
    d.text((x, 120), "The Key of Solomon", font=ImageFont.truetype(reg, 58), fill=paper)
    d.text((x, 190), "the King", font=ImageFont.truetype(reg, 58), fill=paper)
    d.text((x, 272), "Clavicula Salomonis", font=ImageFont.truetype(ita, 34), fill=gold)
    sm = ImageFont.truetype(reg, 28)
    for i, t in enumerate(["Facsimile of the 1889 first edition", "Translated by S. L. MacGregor Mathers", "Hardcover · 7 × 10 in · 160 pages"]):
        d.text((x, 370 + i * 44), t, font=sm, fill=paper)
    og.save(OUT / "key-of-solomon-1889-og.jpg", "JPEG", quality=86)
    print("cover assets written to", OUT, f.size)


if __name__ == "__main__":
    main(sys.argv[1])
