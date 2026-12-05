"""Seitenanalyse: Papierfläche, Tintenmaske, Leerseiten, Textblock, Schärfe, Stempel.

Alle Schwellen sind relativ zum lokal geschätzten Papierhintergrund, damit
Vergilbung, Schatten im Bund und Belichtungsunterschiede nicht stören.
"""
from __future__ import annotations

import cv2
import numpy as np


def estimate_background(gray: np.ndarray, scale: float = 0.125, close_px: int = 15) -> np.ndarray:
    """Papierhintergrund schätzen: Schrift per Closing entfernen, glätten."""
    h, w = gray.shape
    small = cv2.resize(gray, (max(8, int(w * scale)), max(8, int(h * scale))), interpolation=cv2.INTER_AREA)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (close_px, close_px))
    closed = cv2.morphologyEx(small, cv2.MORPH_CLOSE, k)
    closed = cv2.medianBlur(closed, 5)
    closed = cv2.GaussianBlur(closed, (0, 0), 3)
    bg = cv2.resize(closed, (w, h), interpolation=cv2.INTER_CUBIC)
    return np.maximum(bg.astype(np.float32), 1.0)


def paper_region(gray: np.ndarray) -> tuple[int, int, int, int]:
    """Bounding Box der hellen Papierfläche (x0, y0, x1, y1).

    Für Scans mit dunklem Hintergrund/Farbkeil. Ohne erkennbaren Rand
    wird das ganze Bild zurückgegeben.
    """
    h, w = gray.shape
    small = cv2.resize(gray, (w // 8, h // 8), interpolation=cv2.INTER_AREA)
    blur = cv2.GaussianBlur(small, (0, 0), 4)
    thr, _ = cv2.threshold(blur, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    paper_level = np.percentile(blur, 90)
    dark_level = np.percentile(blur, 3)
    # Nur ein deutlich dunkler Scanhintergrund (Unterlage/Karton) zählt, kein Bundschatten
    if paper_level - thr < 25 or dark_level > 0.55 * paper_level:
        return 0, 0, w, h
    mask = (blur > thr).astype(np.uint8)
    n, lab, stats, _ = cv2.connectedComponentsWithStats(mask, 8)
    if n <= 1:
        return 0, 0, w, h
    i = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
    x, y, bw, bh = stats[i, :4]
    if bw * bh < 0.4 * small.size:
        return 0, 0, w, h
    return int(x * 8), int(y * 8), int(min(w, (x + bw) * 8)), int(min(h, (y + bh) * 8))


def ink_mask(gray: np.ndarray, bg: np.ndarray | None = None, rel: float = 0.72) -> np.ndarray:
    """Tinte = deutlich dunkler als lokaler Hintergrund (relativ, nicht global)."""
    if bg is None:
        bg = estimate_background(gray)
    return (gray.astype(np.float32) < bg * rel)


def faint_mask(gray: np.ndarray, bg: np.ndarray, lo: float = 0.72, hi: float = 0.93) -> np.ndarray:
    """Schwache Strukturen (Durchschlag, Stockflecken, sehr blasser Druck)."""
    g = gray.astype(np.float32)
    return (g >= bg * lo) & (g < bg * hi)


def components(mask: np.ndarray, min_area: int = 1):
    n, lab, stats, cent = cv2.connectedComponentsWithStats(mask.astype(np.uint8), 8)
    keep = [i for i in range(1, n) if stats[i, cv2.CC_STAT_AREA] >= min_area]
    return lab, stats, cent, keep


def content_bbox(mask: np.ndarray, min_area: int, edge_margin: int, band_min_area: int | None = None,
                 report: dict | None = None) -> tuple[int, int, int, int] | None:
    """Inhaltsrahmen, der keinen Inhalt abschneidet.

    - Schmale, lange Komponenten am Bildrand (Bundschatten, Schnittkanten) werden ignoriert.
    - Im Randstreifen (edge_margin) zählen nur Komponenten >= band_min_area (kein Staub).
    - Kompakte Komponenten, die den Bildrand berühren, sind INHALT, den der Scan selbst
      beschneidet: sie zählen mit und werden in report["touches_scan_edge"] gemeldet.
    """
    h, w = mask.shape
    band_min_area = band_min_area or min_area * 16
    _, stats, _, keep = components(mask, min_area)
    boxes, touching, skipped = [], [], 0
    for i in keep:
        x, y, bw, bh, a = stats[i]
        touches = x <= 1 or y <= 1 or x + bw >= w - 1 or y + bh >= h - 1
        in_band = x < edge_margin or y < edge_margin or x + bw > w - edge_margin or y + bh > h - edge_margin
        fill = a / max(1, bw * bh)
        if touches and ((bw < 0.06 * w and bh > 0.15 * h) or (bh < 0.06 * h and bw > 0.15 * w)
                        or (fill > 0.6 and (bw < 0.06 * w or bh < 0.06 * h))):
            skipped += 1
            continue  # Schattenstreifen / Kante
        if touches and (a < band_min_area or min(bw, bh) < 0.012 * min(w, h)):
            skipped += 1
            continue  # Staubkrümel/Haarlinie an der Schnittkante
        if bw > 0.97 * w and bh > 0.97 * h:
            skipped += 1
            continue
        if in_band and not touches and a < band_min_area:
            continue  # Staub im Rand
        if touches:
            touching.append([int(x), int(y), int(bw), int(bh), int(a)])
        boxes.append((x, y, x + bw, y + bh))
    if report is not None:
        report["touches_scan_edge"] = touching
        report["edge_artifacts_skipped"] = skipped
    if not boxes:
        return None
    b = np.array(boxes)
    return int(b[:, 0].min()), int(b[:, 1].min()), int(b[:, 2].max()), int(b[:, 3].max())


def sharpness(gray: np.ndarray, mask: np.ndarray) -> float:
    """Varianz des Laplace-Operators in der Umgebung von Tinte (höher = schärfer)."""
    if mask.sum() < 100:
        return 0.0
    lap = cv2.Laplacian(gray.astype(np.float32), cv2.CV_32F, ksize=3)
    near = cv2.dilate(mask.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    return float(lap[near].var())


def stamp_mask(rgb: np.ndarray, min_sat: int = 60, min_area_frac: float = 2e-5) -> np.ndarray:
    """Farbige Stempeltinte (rot/violett/blau) in Farbscans; schwarzer Druck ist unbunt."""
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
    hch, s, v = hsv[..., 0].astype(int), hsv[..., 1], hsv[..., 2]
    hue_ok = (hch < 12) | (hch > 105)  # rot, magenta, violett, blau (OpenCV-Hue 0..179)
    m = (s > min_sat) & (v > 40) & hue_ok
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    lab, stats, _, keep = components(m, int(min_area_frac * m.size))
    out = np.zeros(m.shape, bool)
    for i in keep:
        out |= lab == i
    return out


def analyze_page(gray: np.ndarray, rgb: np.ndarray | None = None, px_per_mm: float | None = None) -> dict:
    h, w = gray.shape
    x0, y0, x1, y1 = paper_region(gray)
    pg = gray[y0:y1, x0:x1]
    bg = estimate_background(pg)
    ink = ink_mask(pg, bg)
    ph, pw = pg.shape
    m = int(0.03 * min(ph, pw))  # Randstreifen ignorieren (Schatten, Schnittkante)
    inner = np.zeros_like(ink)
    inner[m:ph - m, m:pw - m] = True
    ink_in = ink & inner
    ppm = px_per_mm or (pw / 210.0)
    min_area = max(4, int((0.25 * ppm) ** 2))  # ca. 0,25 mm Kantenlänge
    _, stats, _, keep = components(ink_in, min_area)
    big = [i for i in keep if stats[i, cv2.CC_STAT_AREA] >= (1.0 * ppm) ** 2]
    coverage = float(ink_in.mean())
    faint = faint_mask(pg, bg) & inner
    faint_cov = float(faint.mean())
    rep: dict = {}
    bbox = content_bbox(ink, min_area, edge_margin=m, band_min_area=int((1.0 * ppm) ** 2), report=rep)
    if coverage < 0.0008 and len(big) < 3:
        cls = "blank_showthrough" if faint_cov > 0.01 else "blank"
    elif bbox and (bbox[2] - bbox[0]) * (bbox[3] - bbox[1]) < 0.08 * ph * pw:
        cls = "sparse"  # z. B. Zwischentitel, Tafel-Etikett, Stempel allein
    else:
        cls = "content"
    res = {
        "img_px": [w, h],
        "paper_box": [x0, y0, x1, y1],
        "ink_coverage": round(coverage, 5),
        "faint_coverage": round(faint_cov, 5),
        "n_components": len(keep),
        "n_large_components": len(big),
        "content_bbox_in_paper": list(bbox) if bbox else None,
        "content_touches_scan_edge": rep.get("touches_scan_edge", []),
        "edge_artifacts_skipped": rep.get("edge_artifacts_skipped", 0),
        "class": cls,
        "paper_level_p50": float(np.median(bg)),
        "ink_level_p05": float(np.percentile(pg[ink_in], 5)) if ink_in.any() else None,
        "sharpness": round(sharpness(pg, ink_in), 1),
    }
    if rgb is not None:
        sm = stamp_mask(rgb[y0:y1, x0:x1])
        res["stamp_px"] = int(sm.sum())
        if sm.any():
            ys, xs = np.nonzero(sm)
            res["stamp_bbox_in_paper"] = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
    return res
