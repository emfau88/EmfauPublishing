"""Vergleichsbilder für Website/Review aus echten Dateien (kein Retusche-Schritt).

Erzeugt je Sprache (en, de, none) eine 3er-Ansicht (Scan | alte Fassung | diese Ausgabe)
und ein 300-dpi-Detail (alte Fassung | diese Ausgabe). Die Detailausschnitte werden per
Template-Matching auf denselben Bildinhalt gelegt, nicht per Schätzung.

python tools/make_comparisons.py --scan inputs/.../b24884431_0154.jpg --old-pdf ... --old-page 152 \
    --new-pdf .../interior-print-ready.pdf --new-page 152 --detail-page 72 --old-detail-page 72 \
    --detail-rect 3.3,0.9,6.3,4.4 --out local-artifacts/book/preview
"""
import argparse
from pathlib import Path

import cv2
import numpy as np
import pymupdf as fitz
from PIL import Image, ImageDraw, ImageFont

LABELS = {
    "en": (("Library scan (Wellcome Collection)", "Earlier version", "This edition"),
           ("Earlier version (300 dpi print view)", "This edition (300 dpi print view)")),
    "de": (("Original-Scan (Wellcome)", "Bisherige Fassung", "Neue Fassung"),
           ("Bisherige Fassung (300 dpi Druckansicht)", "Neue Fassung (300 dpi Druckansicht)")),
    "none": ((None, None, None), (None, None)),
}


def render(pdf, page, dpi, clip_trim=True):
    p = fitz.open(pdf)[page - 1]
    clip = p.trimbox if clip_trim else None
    pix = p.get_pixmap(dpi=dpi, clip=clip, colorspace=fitz.csGRAY)
    return np.frombuffer(pix.samples, np.uint8).reshape(pix.h, pix.w).copy()


def font(size):
    for f in ("DejaVuSans.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"):
        try:
            return ImageFont.truetype(f, size)
        except OSError:
            pass
    return ImageFont.load_default()


def panel_row(ims, labels, height, out, keep_scale=False):
    """keep_scale=True: alle Panels mit demselben Faktor (echte Größenverhältnisse im Druck)."""
    ims = [Image.fromarray(i).convert("RGB") if isinstance(i, np.ndarray) else i.convert("RGB") for i in ims]
    if keep_scale:
        f = height / max(i.height for i in ims)
        ims = [i.resize((int(i.width * f), int(i.height * f)), Image.LANCZOS) for i in ims]
    else:
        ims = [i.resize((int(i.width * height / i.height), height), Image.LANCZOS) for i in ims]
    top = 35 if labels[0] else 10
    W = sum(i.width for i in ims) + 10 * (len(ims) + 1)
    c = Image.new("RGB", (W, height + top + 10), (235, 235, 235))
    d = ImageDraw.Draw(c)
    x = 10
    for im, lab in zip(ims, labels):
        c.paste(im, (x, top))
        if lab:
            d.text((x + 2, 6), lab, fill="black", font=font(22))
        x += im.width + 10
    out.parent.mkdir(parents=True, exist_ok=True)
    c.save(out, quality=84)


def match_region(new_crop, old_page, scale=1.0, return_geom=False):
    """Findet new_crop in old_page (Mehrskalen-Suche auf invertierten, geglätteten Bildern in 1/4
    Auflösung); gibt den passenden Ausschnitt der alten Seite in voller Auflösung zurück."""
    def prep(im, f):
        im = cv2.resize(255 - im, None, fx=f, fy=f, interpolation=cv2.INTER_AREA)
        return cv2.GaussianBlur(im, (0, 0), 2).astype(np.float32)
    q = 0.25
    O = prep(old_page, q)
    best = None
    for s in np.linspace(0.8, 1.6, 81):
        T = prep(new_crop, q * s * scale)
        if T.shape[0] >= O.shape[0] or T.shape[1] >= O.shape[1]:
            continue
        r = cv2.matchTemplate(O, T, cv2.TM_CCOEFF_NORMED)
        _, v, _, loc = cv2.minMaxLoc(r)
        if best is None or v > best[0]:
            best = (v, loc, T.shape, s)
    v, (x, y), (h, w), s = best
    X, Y, H, W = int(x / q), int(y / q), int(h / q), int(w / q)
    if return_geom:
        return None, v, (X, Y), s * scale
    return old_page[Y:Y + H, X:X + W], v


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--scan", required=True)
    ap.add_argument("--old-pdf", required=True)
    ap.add_argument("--old-page", type=int, required=True)
    ap.add_argument("--new-pdf", required=True)
    ap.add_argument("--new-page", type=int, required=True)
    ap.add_argument("--detail-page", type=int, required=True, help="Seite in der neuen Fassung")
    ap.add_argument("--old-detail-page", type=int, required=True)
    ap.add_argument("--detail-rect", required=True, help="x0,y0,x1,y1 in Zoll ab Schnittkante, neue Fassung")
    ap.add_argument("--name3", default="three-way")
    ap.add_argument("--named", default="detail-300dpi")
    ap.add_argument("--out", required=True, type=Path)
    a = ap.parse_args()

    scan = Image.open(a.scan).convert("RGB")  # Scan in Originalfarbe zeigen, nicht geschönt
    old = render(a.old_pdf, a.old_page, 150, clip_trim=False)
    new = render(a.new_pdf, a.new_page, 150)
    x0, y0, x1, y1 = map(float, a.detail_rect.split(","))
    newd_full = render(a.new_pdf, a.detail_page, 300)
    newd = newd_full[int(y0 * 300):int(y1 * 300), int(x0 * 300):int(x1 * 300)]
    oldd_full = render(a.old_pdf, a.old_detail_page, 300, clip_trim=False)
    # Erst die ganze Tafel registrieren (eindeutig), dann den Detailrahmen umrechnen.
    # Beide bei 300 dpi gerendert: Pixelmaße entsprechen der echten Druckgröße.
    ys, xs = np.where(newd_full < 160)
    bx0, by0, bx1, by1 = xs.min(), ys.min(), xs.max(), ys.max()
    whole = newd_full[by0:by1, bx0:bx1]
    _, score, (ox, oy), s = match_region(whole, oldd_full, 1.0, return_geom=True)
    X0 = int(ox + (x0 * 300 - bx0) * s); Y0 = int(oy + (y0 * 300 - by0) * s)
    X1 = int(ox + (x1 * 300 - bx0) * s); Y1 = int(oy + (y1 * 300 - by0) * s)
    oldd = oldd_full[max(0, Y0):Y1, max(0, X0):X1]
    for lang, (l3, l2) in LABELS.items():
        sfx = "" if lang == "de" else f"-{lang}"
        panel_row([scan, old, new], l3, 840, a.out / f"{a.name3}{sfx}.webp")
        panel_row([oldd, newd], l2, 900, a.out / f"{a.named}{sfx}.webp", keep_scale=True)
    print(f"Tafel-Registrierung NCC {score:.3f}")


if __name__ == "__main__":
    main()
