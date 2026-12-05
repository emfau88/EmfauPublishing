"""Seitenbilder aus Quellen gewinnen, ohne unnötige Neuabtastung.

PDF-Seiten mit genau einem seitenfüllenden Bild werden nativ extrahiert
(keine Interpolation). Andere Seiten werden mit fester DPI gerendert;
das wird im Rückgabewert als `method` vermerkt.
"""
from __future__ import annotations

from pathlib import Path

import fitz
import numpy as np


def pdf_page_image(doc: fitz.Document, pno: int, render_dpi: int = 300) -> tuple[np.ndarray, dict]:
    page = doc[pno]
    infos = page.get_image_info(xrefs=True)
    area = page.rect.width * page.rect.height
    if len(infos) == 1 and infos[0].get("xref"):
        bbox = fitz.Rect(infos[0]["bbox"])
        if bbox.width * bbox.height >= 0.6 * area:
            pix = fitz.Pixmap(doc, infos[0]["xref"])
            if pix.alpha:
                pix = fitz.Pixmap(pix, 0)
            if pix.colorspace is None or pix.colorspace.n != 1:
                pix = fitz.Pixmap(fitz.csGRAY, pix)
            arr = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width)
            return arr.copy(), {"method": "native_image", "px": [pix.width, pix.height],
                                "placed_in": [bbox.width / 72, bbox.height / 72]}
    pix = page.get_pixmap(dpi=render_dpi, colorspace=fitz.csGRAY, alpha=False)
    arr = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width)
    return arr.copy(), {"method": f"render_{render_dpi}dpi", "px": [pix.width, pix.height],
                        "placed_in": [page.rect.width / 72, page.rect.height / 72]}


def spectral_resolution_ratio(gray: np.ndarray, crop: int = 1024) -> float:
    """Anteil der Spektralenergie im oberen Frequenzband (0.5–1.0 Nyquist).

    Hochskalierte Bilder haben dort kaum Energie. Werte deutlich unter dem
    Niveau eines echten Scans gleicher Vorlage deuten auf Interpolation.
    Rein relativer Indikator, kein absoluter DPI-Messwert.
    """
    h, w = gray.shape
    cy, cx = h // 2, w // 2
    c = min(crop, h, w) // 2
    tile = gray[cy - c:cy + c, cx - c:cx + c].astype(np.float32)
    tile -= tile.mean()
    win = np.outer(np.hanning(tile.shape[0]), np.hanning(tile.shape[1]))
    spec = np.abs(np.fft.fftshift(np.fft.fft2(tile * win))) ** 2
    n = tile.shape[0]
    yy, xx = np.mgrid[-n // 2:n // 2, -n // 2:n // 2]
    r = np.sqrt(yy ** 2 + xx ** 2) / (n / 2)
    total = spec[(r > 0.02) & (r <= 1.0)].sum()
    high = spec[(r > 0.5) & (r <= 1.0)].sum()
    return float(high / total) if total > 0 else 0.0


def image_dir_pages(path: Path, pattern: str = "*.jpg") -> list[Path]:
    return sorted(path.glob(pattern))
