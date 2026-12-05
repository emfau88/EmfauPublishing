"""Kontaktbögen und Vorher-Nachher-Vergleiche für die visuelle Prüfung."""
from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont


def _font(size: int):
    for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "DejaVuSans.ttf"):
        try:
            return ImageFont.truetype(f, size)
        except OSError:
            continue
    return ImageFont.load_default()


def contact_sheet(items: list[tuple[str, Image.Image]], out: Path, cols: int = 8, cell: int = 300,
                  title: str = "") -> None:
    rows = (len(items) + cols - 1) // cols
    lab_h = 22
    top = 40 if title else 0
    sheet = Image.new("RGB", (cols * cell, top + rows * (cell + lab_h)), "white")
    d = ImageDraw.Draw(sheet)
    f = _font(15)
    if title:
        d.text((10, 10), title, fill="black", font=_font(20))
    for k, (label, im) in enumerate(items):
        r, c = divmod(k, cols)
        im = im.convert("RGB")
        im.thumbnail((cell - 8, cell - 8))
        x = c * cell + (cell - im.width) // 2
        y = top + r * (cell + lab_h) + (cell - im.height) // 2
        sheet.paste(im, (x, y))
        d.rectangle([x - 1, y - 1, x + im.width, y + im.height], outline=(180, 180, 180))
        d.text((c * cell + 6, top + r * (cell + lab_h) + cell), label, fill=(160, 0, 0), font=f)
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out, quality=88)


def side_by_side(left: Image.Image, right: Image.Image, out: Path, labels=("Original", "Restauriert"),
                 height: int = 1400, crop: tuple[float, float, float, float] | None = None) -> None:
    """Zwei Ansichten nebeneinander. crop=(x0,y0,x1,y1) relativ (0..1) für Detailausschnitte."""
    ims = []
    for im in (left, right):
        im = im.convert("RGB")
        if crop:
            w, h = im.size
            im = im.crop((int(crop[0] * w), int(crop[1] * h), int(crop[2] * w), int(crop[3] * h)))
        s = height / im.height
        ims.append(im.resize((max(1, int(im.width * s)), height), Image.LANCZOS if s < 1 else Image.NEAREST))
    W = ims[0].width + ims[1].width + 30
    canvas = Image.new("RGB", (W, height + 40), (235, 235, 235))
    canvas.paste(ims[0], (10, 35))
    canvas.paste(ims[1], (20 + ims[0].width, 35))
    d = ImageDraw.Draw(canvas)
    f = _font(22)
    d.text((12, 6), labels[0], fill="black", font=f)
    d.text((22 + ims[0].width, 6), labels[1], fill="black", font=f)
    out.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out, quality=90)


def diff_overlay(before: np.ndarray, after: np.ndarray) -> Image.Image:
    """Rot = im Ergebnis entfernt (war dunkel, ist hell), Blau = hinzugekommen."""
    b = before.astype(int)
    a = after.astype(int)
    rgb = np.dstack([a, a, a]).astype(np.uint8)
    removed = (b < 140) & (a > 200)
    added = (b > 200) & (a < 140)
    rgb[removed] = [230, 0, 0]
    rgb[added] = [0, 60, 255]
    return Image.fromarray(rgb)
