"""Casewrap-Cover nach Lulu-Template (Rückseite | Rücken | Vorderseite) aus echten Buchassets.

Maße kommen ausschließlich aus dem Lulu-Template-PDF (Seitengröße) und der dort angegebenen
Rückenbreite (--spine-in, aus dem Template abgelesen). Nichts wird geschätzt: ohne Template
bricht das Werkzeug ab, außer mit --proof-layout (nur Bildschirmansicht, Wasserzeichen).

Motiv: Pentakel Tafel II, Fig. 12 aus dem restaurierten Scan, nur umgefärbt (keine
Retusche, kein Neuzeichnen). Texte aus book/product-facts.json und config [cover].

python tools/cover.py --config config/key-of-solomon-1889.toml --template lulu-cover-template.pdf \
    --spine-in 0.6 --out local-artifacts/book/cover-print-ready.pdf
"""
import argparse
import io
import json
import sys
from pathlib import Path

import numpy as np
import pymupdf as fitz
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from emfau_pipeline.common import load_config  # noqa: E402

FONT_DIR = Path(__file__).resolve().parents[1] / "fonts"


def hex2rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def tinted_motif(gray: np.ndarray, ink_hex: str, bg_hex: str, dpi_px: int) -> bytes:
    """Graustufen-Strich -> Mischung aus Hintergrund und Druckfarbe (Antialiasing bleibt)."""
    a = 1.0 - gray.astype(np.float32) / 255.0  # Tintenanteil 0..1
    ink = np.array(hex2rgb(ink_hex)) * 255
    bg = np.array(hex2rgb(bg_hex)) * 255
    rgb = (bg[None, None] * (1 - a[..., None]) + ink[None, None] * a[..., None]).astype(np.uint8)
    buf = io.BytesIO()
    Image.fromarray(rgb, "RGB").save(buf, "PNG", dpi=(dpi_px, dpi_px))
    return buf.getvalue()


def text_center(page, x0, x1, y, text, size, font, color):
    """Zentrierter Text ab y; gibt die neue y-Position zurück. Bricht ab, wenn er nicht passt."""
    n = text.count("\n") + 1
    h = n * size * 1.25 + size * 0.6
    rc = page.insert_textbox(fitz.Rect(x0, y, x1, y + h), text, fontsize=size, fontname=font[0],
                             lineheight=1.25, color=color, align=1)
    if rc < 0:
        raise SystemExit(f"Text passt nicht: {text[:40]!r}")
    return y + h - rc * 0  # volle Zeilenhöhe


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", required=True, type=Path)
    ap.add_argument("--template", type=Path, help="Lulu-Cover-Template (PDF), verbindlich")
    ap.add_argument("--template-size", type=float, nargs=2, metavar=("W_IN", "H_IN"),
                    help="Gesamtmaß laut Lulu-Template (Zoll), wenn das Template-PDF nicht lokal vorliegt")
    ap.add_argument("--spine-in", type=float, help="Rückenbreite laut Template (Zoll)")
    ap.add_argument("--wrap-in", type=float, help="Umschlag (Wrap) laut Template (Zoll)")
    ap.add_argument("--proof-layout", action="store_true",
                    help="ohne Template: Layoutprobe mit angenommener Rückenbreite, NICHT DRUCKEN")
    ap.add_argument("--out", required=True, type=Path)
    a = ap.parse_args()

    cfg = load_config(a.config)
    cv = cfg["cover"]
    root = Path(cfg["paths"]["root"])
    if not root.is_absolute():
        root = (a.config.parent / root).resolve()
    import os
    root = Path(os.environ.get("EMFAU_PROJECT_ROOT", root))
    facts = json.loads((Path(__file__).resolve().parents[2] / "product-facts.json").read_text())

    # Casewrap: Deckelfläche je Seite ist größer als das Buchblock-Endformat (Lulu 7x10: 7,25 x 10,5 in)
    trim_w = cv.get("panel_w_in", cfg["print"]["trim_w_in"])
    trim_h = cv.get("panel_h_in", cfg["print"]["trim_h_in"])
    if a.template or a.template_size:
        if a.template:
            t = fitz.open(a.template)[0]
            W, H = t.rect.width / 72, t.rect.height / 72
        else:
            W, H = a.template_size
        if a.spine_in is None or a.wrap_in is None:
            raise SystemExit("--spine-in und --wrap-in aus dem Template ablesen und angeben (nicht schätzen).")
        spine = a.spine_in
        exp_w, exp_h = 2 * (trim_w + a.wrap_in) + spine, trim_h + 2 * a.wrap_in
        if abs(exp_w - W) > 0.005 or abs(exp_h - H) > 0.005:
            raise SystemExit(f"Template {W:.3f}x{H:.3f} in widerspricht Panel {trim_w}x{trim_h} + Wrap {a.wrap_in}"
                             f" + Rücken {spine} (= {exp_w:.3f}x{exp_h:.3f})")
        watermark = None
    elif a.proof_layout:
        spine = a.spine_in or 0.5
        wrap = cfg["cover"].get("assumed_wrap_in", 0.75)
        W, H = 2 * (trim_w + wrap) + spine, trim_h + 2 * wrap
        watermark = f"LAYOUT PROOF – NOT FOR PRINT – spine {spine:.3f} in ASSUMED"
    else:
        raise SystemExit("Ohne Lulu-Template kein Druckcover. Für eine Layoutprobe --proof-layout.")

    wrap_x = (W - 2 * trim_w - spine) / 2  # Umschlag links/rechts (aus Template-Maßen abgeleitet)
    wrap_y = (H - trim_h) / 2
    if wrap_x < 0 or wrap_y < 0:
        raise SystemExit(f"Template {W:.3f}x{H:.3f} in passt nicht zu Trim {trim_w}x{trim_h} + Rücken {spine}")
    P = 72
    back = fitz.Rect(wrap_x * P, wrap_y * P, (wrap_x + trim_w) * P, (wrap_y + trim_h) * P)
    sp = fitz.Rect(back.x1, back.y0, back.x1 + spine * P, back.y1)
    front = fitz.Rect(sp.x1, back.y0, sp.x1 + trim_w * P, back.y1)
    safe = cfg["cover"].get("safe_in", 0.75) * P  # Lulu: Sicherheitsabstand Hardcover ab Schnitt/Falz

    bg, ink = cv["background"], cv["ink"]
    doc = fitz.open()
    pg = doc.new_page(width=W * P, height=H * P)
    pg.draw_rect(pg.rect, color=None, fill=hex2rgb(bg))
    serif = ("ebg", str(FONT_DIR / cv.get("font_file", "EBGaramond[wght].ttf")))
    serif_i = ("ebgi", str(FONT_DIR / cv.get("font_file_italic", "EBGaramond-Italic[wght].ttf")))
    col = hex2rgb(ink)
    pg.insert_font(fontname=serif[0], fontfile=serif[1])
    pg.insert_font(fontname=serif_i[0], fontfile=serif_i[1])

    # Rahmen auf der Vorderseite (innerhalb Sicherheitszone)
    # Rahmen nicht nahe an der Kante: Lulu-Elemente können bis 0,125 in wandern, Randnähe zeigt jeden Versatz
    fo = cfg["cover"].get("frame_in", 0.65) * P
    fr = fitz.Rect(front.x0 + fo, front.y0 + fo, front.x1 - fo, front.y1 - fo)
    pg.draw_rect(fr, color=col, width=1.2)
    pg.draw_rect(fitz.Rect(fr.x0 + 5, fr.y0 + 5, fr.x1 - 5, fr.y1 - 5), color=col, width=0.5)

    ti = max(safe, fo + 0.2 * P)  # Text innerhalb Rahmen und Sicherheitszone
    inner = fitz.Rect(front.x0 + ti, front.y0 + ti, front.x1 - ti, front.y1 - ti)
    y = inner.y0 + 0.2 * P
    y = text_center(pg, inner.x0, inner.x1, y, "THE", 18, serif, col)
    y = text_center(pg, inner.x0 - 24, inner.x1 + 24, y - 4, "KEY OF SOLOMON", 36, serif, col)
    y = text_center(pg, inner.x0, inner.x1, y - 6, "THE KING", 18, serif, col)
    y = text_center(pg, inner.x0, inner.x1, y, "(Clavicula Salomonis)", 13, serif_i, col) + 8

    # Motiv aus restauriertem Scan
    src = root / cfg["paths"]["work"] / "restored" / f"C{cv['motif_canvas']:03d}.png"
    g = np.asarray(Image.open(src).convert("L"))
    x0, y0, x1, y1 = cv["motif_box_px"]
    crop = g[y0:y1, x0:x1]
    mw = cv.get("motif_width_in", 3.6) * P
    mh = mw * crop.shape[0] / crop.shape[1]
    mr = fitz.Rect(front.x0 + (front.width - mw) / 2, y, front.x0 + (front.width + mw) / 2, y + mh)
    eff_dpi = crop.shape[1] / (mw / P)
    pg.insert_image(mr, stream=tinted_motif(crop, ink, bg, int(eff_dpi)))
    y = mr.y1 + 18
    y = text_center(pg, inner.x0, inner.x1, y, "TRANSLATED AND EDITED FROM ANCIENT MANUSCRIPTS\nIN THE BRITISH MUSEUM BY", 9.5, serif, col)
    y = text_center(pg, inner.x0 - 12, inner.x1 + 12, y + 2, "S. LIDDELL MACGREGOR MATHERS", 16, serif, col)
    y = text_center(pg, inner.x0, inner.x1, y + 8, cv["front_edition_line"], 11, serif_i, col)
    if y > inner.y1:
        raise SystemExit(f"Vorderseite läuft aus der Sicherheitszone ({(y - inner.y1) / P:.2f} in)")

    # Rücken (Text um 90° gedreht, Abstand laut Spezifikation)
    clear = cfg["cover"].get("spine_clearance_in", 0.125) * P
    if spine * P > 2 * clear + 9:
        sr = fitz.Rect(sp.x0 + clear, sp.y0 + safe, sp.x1 - clear, sp.y1 - safe)
        pg.insert_textbox(sr, cv["spine_text"], fontsize=min(13, (sr.width) * 0.62), fontname=serif[0],
                          color=col, align=1, rotate=270)

    # Rückseite
    bi = fitz.Rect(back.x0 + safe, back.y0 + safe + 0.2 * P, back.x1 - safe, back.y1 - safe)
    body = cv["back_text"].strip() + "\n\n" + facts["limitation_statement"] + "\n\nSource: Wellcome Collection. Public Domain Mark."
    rc = pg.insert_textbox(bi, body, fontsize=10.5, fontname=serif[0], lineheight=1.3, color=col, align=0)
    if rc < 0:
        raise SystemExit("Rückentext zu lang")

    if watermark:
        pg.insert_text((front.x0 + 20, front.y1 - 12), watermark, fontsize=9, color=(1, 0, 0))
        for r in (back, sp, front):
            pg.draw_rect(r, color=(1, 0, 0), width=0.4, dashes="[3 3]")
    doc.set_metadata({"title": "The Key of Solomon (1889) – cover", "producer": "emfau_pipeline"})
    a.out.parent.mkdir(parents=True, exist_ok=True)
    doc.save(a.out, garbage=4, deflate=True)
    print(f"{a.out}: {W:.3f} x {H:.3f} in, Rücken {spine:.3f} in, Motiv {eff_dpi:.0f} dpi"
          + (" [LAYOUTPROBE]" if watermark else ""))


if __name__ == "__main__":
    main()
