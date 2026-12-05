"""Casewrap-Cover nach Lulu-Template (Rückseite | Rücken | Vorderseite).

Gestaltung: übernommen aus dem Cover-Kit r1 des Eigentümers (Titelhierarchie, flache Hintergrund-
textur, Vektorornamente, Pentakel Tafel IX Fig. 40, gegliederte Rückseite). Technik: Maße nur aus dem
Lulu-Template (Gesamtmaß, Rücken, Wrap), Sicherheitszonen geprüft, Abbruch bei Widerspruch.

Motiv: Ausschnitt aus dem eingebetteten Bild der Innenteil-Seite (Tafel IX), nur umgefärbt, keine
Retusche, kein Neuzeichnen. Der Innenteil wird per SHA-256 gegen product-facts.json geprüft.

python tools/cover.py --config config/key-of-solomon-1889.toml --interior <interior-print-ready.pdf> \
    --template-size 16.375 11.75 --spine-in 0.625 --wrap-in 0.625 \
    --out <cover-print-ready.pdf> [--guides <pruefversion.pdf>] [--previews <ordner>]
"""
import argparse
import hashlib
import io
import json
import sys
from pathlib import Path

import numpy as np
import pymupdf as fitz
from PIL import Image
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from emfau_pipeline.common import load_config  # noqa: E402

FONT_DIR = Path(__file__).resolve().parents[1] / "fonts"
P = 72


def sha256(p: Path) -> str:
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def rgb(h):
    h = h.lstrip("#")
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32)


def load_motif(interior: Path, page_no: int, box):
    d = fitz.open(interior)
    imgs = d[page_no - 1].get_images()
    if len(imgs) != 1:
        raise SystemExit(f"Seite {page_no}: erwartet genau 1 Bild, gefunden {len(imgs)}")
    pix = fitz.Pixmap(d, imgs[0][0])
    if pix.n != 1:
        pix = fitz.Pixmap(fitz.csGRAY, pix)
    a = np.frombuffer(pix.samples, np.uint8).reshape(pix.height, pix.width)
    x0, y0, x1, y1 = box
    return a[y0:y1, x0:x1].copy()


def geometry(cv, a):
    pw, ph = cv["panel_w_in"], cv["panel_h_in"]
    if a.template:
        t = fitz.open(a.template)[0]
        W, H = t.rect.width / P, t.rect.height / P
    else:
        W, H = a.template_size
    s, w = a.spine_in, a.wrap_in
    ew, eh = 2 * (pw + w) + s, ph + 2 * w
    if abs(ew - W) > 0.005 or abs(eh - H) > 0.005:
        raise SystemExit(f"Template {W:.3f}x{H:.3f} in widerspricht Panel {pw}x{ph} + Wrap {w} + Rücken {s} "
                         f"(= {ew:.3f}x{eh:.3f})")
    back = (w, w, pw, ph)
    spine = (w + pw, w, s, ph)
    front = (w + pw + s, w, pw, ph)
    return W, H, back, spine, front


def build(cfg, facts, a, guides=False):
    cv = cfg["cover"]
    W, H, back, spine, front = geometry(cv, a)
    safe = cv["safe_in"]
    BG, GOLD, PALE, TEXT = cv["background"], cv["gold"], cv["pale"], cv["text"]
    dpi = cv.get("raster_dpi", 300)

    # Flache, kontrastarme Drucktextur über das ganze Blatt inkl. Wrap (kein Foto, keine Schatten)
    rng = np.random.default_rng(1889)
    wpx, hpx = round(W * dpi), round(H * dpi)
    noise = rng.integers(-3, 4, (hpx, wpx), dtype=np.int16)
    bg = np.empty((hpx, wpx, 3), np.uint8)
    for i, b in enumerate(rgb(BG)):
        bg[:, :, i] = np.clip(b + noise, 0, 255).astype(np.uint8)
    del noise

    motif = load_motif(a.interior, cv["motif_page"], cv["motif_box_px"])
    fx, fy, fw, fh = front
    mw = cv["motif_width_in"]
    mh = mw * motif.shape[0] / motif.shape[1]
    native = motif.shape[1] / mw
    if native < 300:
        raise SystemExit(f"Motiv nur {native:.0f} ppi")
    mx, my = fx + (fw - mw) / 2, fy + cv["motif_top"] * fh / 10
    x, y, w, h = round(mx * dpi), round(my * dpi), round(mw * dpi), round(mh * dpi)
    al = 1 - np.asarray(Image.fromarray(motif).resize((w, h), Image.Resampling.LANCZOS), np.float32) / 255
    # Papierton (JPEG-Rauschen 250-255) exakt auf Hintergrund abbilden, sonst zeichnet sich ein Rechteck ab.
    # Reine Tonwertzuordnung; Striche bleiben unverändert erhalten.
    t0 = cv.get("motif_paper_cut", 0.05)
    al = np.clip((al - t0) / (1 - t0), 0, 1)[..., None]
    bg[y:y + h, x:x + w] = np.rint(bg[y:y + h, x:x + w] * (1 - al) + rgb(GOLD) * al).astype(np.uint8)
    bio = io.BytesIO()
    Image.fromarray(bg).save(bio, format="PNG")
    bio.seek(0)
    del bg

    pdfmetrics.registerFont(TTFont("CoverSerif", str(FONT_DIR / "EBGaramond[wght].ttf")))
    pdfmetrics.registerFont(TTFont("CoverItalic", str(FONT_DIR / "EBGaramond-Italic[wght].ttf")))
    out = io.BytesIO()
    c = canvas.Canvas(out, pagesize=(W * P, H * P), pageCompression=1, initialFontName="CoverSerif")
    c.setTitle("The Key of Solomon the King – cover" + (" – PRÜFVERSION" if guides else ""))
    c.setAuthor(cfg["frontmatter"]["imprint"])
    c.drawImage(ImageReader(bio), 0, 0, W * P, H * P)

    col = HexColor
    xy = lambda x, y: (x * P, (H - y) * P)  # noqa: E731  (Zoll, Ursprung oben links)
    used = []  # (panel, x0, y0, x1, y1) in Zoll, für die Sicherheitsprüfung

    def note(panel, x0, y0, x1, y1):
        used.append((panel, x0, y0, x1, y1))

    def text(panel, yy, s, size, face="CoverSerif", fill=TEXT, spacing=0.0):
        px, py, pw, ph = panel
        ww = (pdfmetrics.stringWidth(s, face, size) + max(0, len(s) - 1) * spacing) / P
        if ww > pw - 1.6:
            raise SystemExit(f"Text zu breit: {s!r}")
        x0, base = px + (pw - ww) / 2, py + yy * ph / 10
        t = c.beginText(x0 * P, (H - base) * P)
        t.setFont(face, size); t.setFillColor(col(fill)); t.setCharSpace(spacing); t.textOut(s); t.setCharSpace(0)
        c.drawText(t)
        note(panel, x0, base - size * 0.75 / P, x0 + ww, base + size * 0.25 / P)

    def diamond(x, y, r=.045):
        c.setFillColor(col(GOLD))
        p = c.beginPath(); p.moveTo(*xy(x, y - r)); p.lineTo(*xy(x + r, y)); p.lineTo(*xy(x, y + r)); p.lineTo(*xy(x - r, y)); p.close()
        c.drawPath(p, fill=1, stroke=0)

    def line(x1, y1, x2, y2, lw=.6):
        c.setStrokeColor(col(GOLD)); c.setLineWidth(lw); c.line(*xy(x1, y1), *xy(x2, y2))

    def flourish(x, y, sx, sy):
        def pt(u, v):
            return xy(x + sx * u, y + sy * v)
        c.setStrokeColor(col(GOLD)); c.setLineWidth(.9)
        for mirror in (False, True):
            def q(u, v, m=mirror):
                return pt(v, u) if m else pt(u, v)
            p = c.beginPath(); p.moveTo(*q(.025, .025)); p.curveTo(*q(.12, .34), *q(.48, .16), *q(.63, .08))
            p.curveTo(*q(.47, .02), *q(.38, .16), *q(.49, .19)); p.curveTo(*q(.59, .22), *q(.58, .13), *q(.52, .13)); c.drawPath(p)
            p = c.beginPath(); p.moveTo(*q(.14, .14)); p.curveTo(*q(.22, .40), *q(.41, .38), *q(.42, .28))
            p.curveTo(*q(.33, .31), *q(.25, .25), *q(.14, .14)); c.drawPath(p)
        diamond(x + sx * .075, y + sy * .075, .027)

    def frame(panel):
        px, py, pw, ph = panel
        a_, b_ = cv["frame_outer_in"], cv["frame_inner_in"]
        for m, lw in ((a_, 1.05), (b_, .38)):
            c.setStrokeColor(col(GOLD)); c.setLineWidth(lw)
            c.rect(*xy(px + m, py + ph - m), (pw - 2 * m) * P, (ph - 2 * m) * P, stroke=1, fill=0)
        for xx, yy, sx, sy in ((px + b_, py + b_, 1, 1), (px + pw - b_, py + b_, -1, 1),
                               (px + b_, py + ph - b_, 1, -1), (px + pw - b_, py + ph - b_, -1, -1)):
            flourish(xx, yy, sx, sy)
        note(panel, px + a_, py + a_, px + pw - a_, py + ph - a_)

    def rule(panel, yy, half=.75):
        px, py, pw, ph = panel
        cx, yy = px + pw / 2, py + yy * ph / 10
        line(cx - half, yy, cx - .095, yy); line(cx + .095, yy, cx + half, yy); diamond(cx, yy)

    def paragraph(panel, yy, s, size, leading):
        px, py, pw, ph = panel
        left, usable = px + cv["back_text_inset_in"], (pw - 2 * cv["back_text_inset_in"]) * P
        lines, cur = [], ""
        for word in s.split():
            cand = (cur + " " + word).strip()
            if pdfmetrics.stringWidth(cand, "CoverSerif", size) > usable and cur:
                lines.append(cur); cur = word
            else:
                cur = cand
        if cur:
            lines.append(cur)
        for n, ss in enumerate(lines):
            c.setFont("CoverSerif", size); c.setFillColor(col(TEXT))
            c.drawString(*xy(left, py + yy + n * leading / P), ss)
        note(panel, left, py + yy - size * 0.75 / P, left + usable / P, py + yy + (len(lines) - 1) * leading / P + size * .25 / P)
        return yy + len(lines) * leading / P

    imprint = cfg["frontmatter"]["imprint"].upper()
    frame(front); frame(back)
    text(front, 1.45, "THE", 22, fill=GOLD, spacing=2)
    text(front, 2.13, "KEY OF", 45, fill=GOLD, spacing=2)
    text(front, 2.88, "SOLOMON", 51, fill=GOLD, spacing=1.2)
    text(front, 3.20, "THE KING", 19, fill=PALE, spacing=2)
    note(front, mx, my, mx + mw, my + mh)
    motif_bottom = (my + mh - fy) * 10 / fh
    if motif_bottom > 6.95:
        raise SystemExit("Motiv kollidiert mit Untertitel")
    text(front, 7.16, "Clavicula Salomonis", 19, face="CoverItalic", fill=PALE)
    rule(front, 7.48, 1.12)
    text(front, 7.88, "Translated and edited by", 12, face="CoverItalic")
    text(front, 8.17, "S. L. MACGREGOR MATHERS", 16, fill=GOLD, spacing=.7)
    text(front, 8.62, cv["front_edition_line"], 12, fill=PALE, spacing=1.4)
    text(front, 8.93, imprint, 10, fill=GOLD, spacing=1.4)

    text(back, 1.73, cv["back_kicker_1"], 17, fill=GOLD, spacing=1.4)
    text(back, 2.11, cv["back_kicker_2"], 23, fill=GOLD, spacing=.7)
    rule(back, 2.43, .95)
    yy = 2.94 * back[3] / 10
    paras = [p.strip() for p in cv["back_paragraphs"].strip().split("\n\n")]
    for i, ptxt in enumerate(paras):
        yy = paragraph(back, yy + (0 if i == 0 else .27), " ".join(ptxt.split()), 16, 21)
    rule(back, (yy + .12) * 10 / back[3], .8)
    yy = paragraph(back, yy + .51, facts["limitation_statement"], 13.5, 18)
    if yy > 8.20 * back[3] / 10:
        raise SystemExit("Rückentext läuft in die Fußzeile")
    text(back, 8.54, cv["back_source_line"], 10, fill=PALE, spacing=.9)
    text(back, 8.93, imprint, 10, fill=GOLD, spacing=1.4)

    sx, sy, sw, sh = spine
    clear = cv["spine_clearance_in"]
    fs = min(13, (sw - 2 * clear) * P * .68)
    st = cv["spine_text"]
    sl = pdfmetrics.stringWidth(st, "CoverSerif", fs) / P
    if sl > sh - 2 * safe:
        raise SystemExit("Rückentext länger als Rücken minus Sicherheitszone")
    c.saveState(); c.translate(*xy(sx + sw / 2, sy + sh / 2)); c.rotate(-90)
    c.setFont("CoverSerif", fs); c.setFillColor(col(GOLD)); c.drawCentredString(0, -fs * .33, st); c.restoreState()
    if fs * 0.72 / P > sw - 2 * clear:
        raise SystemExit("Rückenschrift verletzt den Abstand zur Rückenkante")

    # Sicherheitsprüfung: alle Elemente innerhalb Panel minus Sicherheitsabstand
    for panel, x0, y0, x1, y1 in used:
        px, py, pw, ph = panel
        lim = safe - 0.04 if (x1 - x0) > pw - 2 * safe - 0.1 and (y1 - y0) > ph - 2 * safe - 0.1 else safe
        if x0 < px + lim - 1e-6 or y0 < py + lim - 1e-6 or x1 > px + pw - lim + 1e-6 or y1 > py + ph - lim + 1e-6:
            raise SystemExit(f"Element außerhalb der Sicherheitszone: {(x0, y0, x1, y1)}")

    if guides:
        def box(x, y, w, h, rgbc, lw=.8, dash=None):
            c.setStrokeColorRGB(*rgbc); c.setLineWidth(lw); c.setDash(*(dash or ()))
            c.rect(x * P, (H - y - h) * P, w * P, h * P, stroke=1, fill=0); c.setDash()
        for pnl in (back, front):
            box(*pnl, (.3, .6, 1))                                         # Deckelkante / Falz
            px, py, pw, ph = pnl
            box(px + .625, py + .625, pw - 1.25, ph - 1.25, (0, .8, 0))     # Lulu-Sicherheitslinie
            box(px + safe, py + safe, pw - 2 * safe, ph - 2 * safe, (1, 0, 0), .5, ([4, 3],))  # unsere 0,75
        box(*spine, (.8, .3, .9))
        for hx in (spine[0] - .25, spine[0] + spine[2] + .25):              # Gelenk ca. 0,25 in
            c.setStrokeColorRGB(1, .6, 0); c.setLineWidth(.5); c.setDash(2, 2)
            c.line(hx * P, 0, hx * P, H * P); c.setDash()
        box(spine[0] - .625 - 3.622, H - 1.25 - 1.26, 3.622, 1.26, (1, .9, 0), .6, ([6, 3],))  # Barcode (optional)
        c.setFont("CoverSerif", 9); c.setFillColorRGB(1, .2, .2)
        c.drawString(10, H * P - 12, "PRÜFVERSION – NICHT HOCHLADEN. Blau: Deckelkante/Falz, grün: Lulu-Sicherheit 0,625 in, "
                     "rot gestrichelt: 0,75 in, violett: Rücken, orange: Gelenk, gelb: Barcodefeld (optional, keine ISBN)")
    c.showPage(); c.save()
    return out.getvalue(), dict(W=W, H=H, back=back, spine=spine, front=front, motif_native_ppi=round(native, 1),
                                spine_font_pt=round(fs, 2))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", required=True, type=Path)
    ap.add_argument("--interior", required=True, type=Path, help="interior-print-ready.pdf (SHA wird geprüft)")
    ap.add_argument("--template", type=Path, help="Lulu-Cover-Template (PDF)")
    ap.add_argument("--template-size", type=float, nargs=2, metavar=("W_IN", "H_IN"))
    ap.add_argument("--spine-in", type=float, required=True, help="Rückenbreite laut Template")
    ap.add_argument("--wrap-in", type=float, required=True, help="Wrap laut Template")
    ap.add_argument("--out", required=True, type=Path)
    ap.add_argument("--guides", type=Path, help="zusätzlich Prüfversion mit Template-Hilfslinien")
    ap.add_argument("--previews", type=Path, help="Ordner für Vorschaubilder vorn/hinten/Rücken")
    a = ap.parse_args()
    if not (a.template or a.template_size):
        raise SystemExit("Ohne Lulu-Template-Maße kein Cover (nichts schätzen).")
    cfg = load_config(a.config)
    facts = json.loads((Path(__file__).resolve().parents[2] / "product-facts.json").read_text())
    if sha256(a.interior) != facts["interior_sha256"]:
        raise SystemExit("Innenteil weicht von product-facts.json ab")

    pdf, info = build(cfg, facts, a)
    a.out.parent.mkdir(parents=True, exist_ok=True)
    a.out.write_bytes(pdf)
    if a.guides:
        gpdf, _ = build(cfg, facts, a, guides=True)
        a.guides.write_bytes(gpdf)
    if a.previews:
        a.previews.mkdir(parents=True, exist_ok=True)
        pg = fitz.open(stream=pdf, filetype="pdf")[0]
        for name, (x, y, w, h) in (("front", info["front"]), ("back", info["back"]), ("spine", info["spine"])):
            pad = 0.0 if name != "spine" else 0.3
            clip = fitz.Rect((x - pad) * P, y * P, (x + w + pad) * P, (y + h) * P)
            pg.get_pixmap(dpi=150 if name != "spine" else 200, clip=clip).save(a.previews / f"cover-preview-{name}.png")
    info["sha256"] = hashlib.sha256(pdf).hexdigest()
    info["bytes"] = len(pdf)
    print(json.dumps(info, ensure_ascii=False))


if __name__ == "__main__":
    main()
