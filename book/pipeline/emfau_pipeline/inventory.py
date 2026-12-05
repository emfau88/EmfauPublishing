"""Forensisches Inventar von PDFs und Bildordnern.

Pro PDF: Hash, Metadaten, Seitenboxen, Rotation, eingebettete Bilder mit
effektiver Auflösung bei tatsächlicher Platzierung, Textlayer, Fonts.
Pro Bildordner: Hash, Pixelmaße, Farbmodus, ggf. DPI-Tag.
"""
from __future__ import annotations

from pathlib import Path

import fitz  # PyMuPDF
from PIL import Image

from .common import dump_json, sha256

PT_PER_IN = 72.0


def _box(r) -> list[float]:
    return [round(r.x0, 2), round(r.y0, 2), round(r.x1, 2), round(r.y1, 2)]


def inventory_pdf(path: Path) -> dict:
    doc = fitz.open(path)
    out = {
        "path": str(path),
        "bytes": path.stat().st_size,
        "sha256": sha256(path),
        "page_count": doc.page_count,
        "metadata": doc.metadata,
        "pdf_version": doc.metadata.get("format"),
        "is_encrypted": doc.is_encrypted,
        "pages": [],
    }
    fonts_all: set[str] = set()
    for pno in range(doc.page_count):
        p = doc[pno]
        rec = {
            "pdf_page": pno + 1,
            "mediabox": _box(p.mediabox),
            "cropbox": _box(p.cropbox),
            "trimbox": _box(p.trimbox),
            "bleedbox": _box(p.bleedbox),
            "rotation": p.rotation,
            "width_in": round(p.mediabox.width / PT_PER_IN, 4),
            "height_in": round(p.mediabox.height / PT_PER_IN, 4),
            "text_chars": len(p.get_text("text").strip()),
            "fonts": sorted({f[3] for f in p.get_fonts()}),
            "images": [],
        }
        fonts_all.update(rec["fonts"])
        for info in p.get_image_info(xrefs=True):
            bbox = fitz.Rect(info["bbox"])
            w_in = bbox.width / PT_PER_IN
            h_in = bbox.height / PT_PER_IN
            img = {
                "xref": info.get("xref"),
                "px_w": info["width"],
                "px_h": info["height"],
                "bpc": info.get("bpc"),
                "colorspace": info.get("cs-name"),
                "placed_in": [round(w_in, 3), round(h_in, 3)],
                "bbox_pt": _box(bbox),
                "eff_dpi_x": round(info["width"] / w_in, 1) if w_in > 0 else None,
                "eff_dpi_y": round(info["height"] / h_in, 1) if h_in > 0 else None,
            }
            if info.get("xref"):
                try:
                    img["filter"] = doc.xref_get_key(info["xref"], "Filter")[1]
                except Exception:  # pragma: no cover
                    img["filter"] = None
            rec["images"].append(img)
        out["pages"].append(rec)
    out["fonts_all"] = sorted(fonts_all)
    sizes = {(pg["width_in"], pg["height_in"]) for pg in out["pages"]}
    out["distinct_page_sizes_in"] = sorted(sizes)
    dpis = [min(i["eff_dpi_x"], i["eff_dpi_y"]) for pg in out["pages"] for i in pg["images"] if i["eff_dpi_x"]]
    if dpis:
        dpis.sort()
        out["eff_dpi_min"] = dpis[0]
        out["eff_dpi_median"] = dpis[len(dpis) // 2]
        out["eff_dpi_max"] = dpis[-1]
    return out


def inventory_image_dir(path: Path, pattern: str = "*.jpg") -> dict:
    files = sorted(path.glob(pattern))
    out = {"path": str(path), "count": len(files), "images": []}
    for f in files:
        with Image.open(f) as im:
            rec = {
                "file": f.name,
                "bytes": f.stat().st_size,
                "sha256": sha256(f),
                "px_w": im.width,
                "px_h": im.height,
                "mode": im.mode,
                "dpi_tag": im.info.get("dpi"),
            }
        out["images"].append(rec)
    out["total_bytes"] = sum(r["bytes"] for r in out["images"])
    return out


def write_inventory(sources: dict[str, Path], out_json: Path) -> dict:
    res = {}
    for name, p in sources.items():
        if p.is_dir():
            res[name] = inventory_image_dir(p)
        elif p.suffix.lower() == ".pdf":
            try:
                res[name] = inventory_pdf(p)
            except Exception as e:  # beschädigte/abgeschnittene PDFs dokumentieren statt abbrechen
                res[name] = {"path": str(p), "bytes": p.stat().st_size, "sha256": sha256(p),
                             "error": f"{type(e).__name__}: {e}", "readable": False}
    dump_json(out_json, res)
    return res
