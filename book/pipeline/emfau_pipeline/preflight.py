"""Lokaler technischer Preflight einer Innenteil-PDF.

Ersetzt weder den Lulu-Validator noch einen physischen Probedruck.
"""
from __future__ import annotations

from pathlib import Path

import fitz
import numpy as np

from .common import sha256


def preflight(pdf: Path, spec: dict, min_dpi: float = 300.0) -> dict:
    doc = fitz.open(pdf)
    exp_w = (spec["trim_w_in"] + 2 * spec.get("bleed_in", 0)) * 72
    exp_h = (spec["trim_h_in"] + 2 * spec.get("bleed_in", 0)) * 72
    res = {"file": str(pdf), "bytes": pdf.stat().st_size, "sha256": sha256(pdf),
           "page_count": doc.page_count, "pdf_version": doc.metadata.get("format"),
           "checks": [], "pages": []}
    fails = []

    def check(name, ok, detail=""):
        res["checks"].append({"check": name, "result": "PASS" if ok else "FAIL", "detail": detail})
        if not ok:
            fails.append(name)

    sizes_ok = True
    rgb_imgs, low_dpi, blanks, fonts, transp = [], [], [], set(), []
    for i, p in enumerate(doc):
        r = p.mediabox
        if abs(r.width - exp_w) > 0.5 or abs(r.height - exp_h) > 0.5:
            sizes_ok = False
        if p.rotation:
            sizes_ok = False
        for f in p.get_fonts():
            fonts.add((f[0], f[3], f[2]))  # xref, Name, Typ (f[1] ist nur die Endung)
        dpis = []
        for info in p.get_image_info(xrefs=True):
            bb = fitz.Rect(info["bbox"])
            if bb.width > 0:
                dpis.append(min(info["width"] / (bb.width / 72), info["height"] / (bb.height / 72)))
            cs = info.get("cs-name") or ""
            if "RGB" in cs or "CMYK" in cs:
                rgb_imgs.append(i + 1)
            xref = info.get("xref")
            if xref and doc.xref_get_key(xref, "SMask")[0] != "null":
                transp.append(i + 1)
        pix = p.get_pixmap(dpi=24, colorspace=fitz.csGRAY)
        arr = np.frombuffer(pix.samples, np.uint8)
        is_blank = bool((arr < 200).mean() < 0.0005)
        if is_blank:
            blanks.append(i + 1)
        mind = round(min(dpis), 1) if dpis else None
        if mind is not None and mind < min_dpi:
            low_dpi.append((i + 1, mind))
        res["pages"].append({"page": i + 1, "min_image_dpi": mind, "blank": is_blank})
    check("einheitliche Seitengröße inkl. Beschnitt, keine Rotation", sizes_ok,
          f"erwartet {exp_w / 72:.3f} x {exp_h / 72:.3f} in")
    check("keine RGB/CMYK-Bilder im SW-Innenteil", not rgb_imgs, f"Seiten: {rgb_imgs[:20]}")
    check("keine Transparenz (SMask)", not transp, f"Seiten: {transp[:20]}")
    check(f"effektive Bildauflösung >= {min_dpi:.0f} dpi", not low_dpi, f"{len(low_dpi)} Seiten darunter: {low_dpi[:15]}")
    # Zuverlässig: Fontprogramm tatsächlich aus der Datei extrahieren. Leerer Inhalt = nicht eingebettet.
    # Type3-Fonts bestehen aus PDF-Operatoren und gelten als eingebettet.
    emb_missing, font_rows = [], []
    for xref, name, ftype in sorted(fonts):
        if ftype == "Type3":
            font_rows.append((name, ftype, "type3"))
            continue
        _, ext, _, content = doc.extract_font(xref)
        ok = bool(content) and ext != "n/a"
        font_rows.append((name, ftype, f"{ext}:{len(content)}B" if ok else "NICHT eingebettet"))
        if not ok:
            emb_missing.append(name)
    check("alle Schriften eingebettet (Fontprogramm extrahiert)", not emb_missing,
          f"{len(font_rows)} Fonts; fehlend: {emb_missing}")
    pc = doc.page_count
    rules = spec.get("page_count_constraints") or {}
    if rules.get("min"):
        check("Mindestseitenzahl", pc >= rules["min"], f"{pc} >= {rules['min']}")
    if rules.get("max"):
        check("Höchstseitenzahl", pc <= rules["max"], f"{pc} <= {rules['max']}")
    if rules.get("multiple_of"):
        check("Seitenzahl Vielfaches", pc % rules["multiple_of"] == 0, f"{pc} % {rules['multiple_of']}")
    res["blank_pages"] = blanks
    res["fonts"] = font_rows
    res["result"] = "PASS" if not fails else "FAIL"
    res["note"] = "local preflight only – kein Lulu-Validator, kein Probedruck"
    return res
