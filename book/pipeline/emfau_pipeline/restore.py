"""Nicht-destruktive Bildrestaurierung einer Scan-Seite.

Schritte (alle parametrisiert, alle protokolliert):
  1. Papierfläche erkennen und zuschneiden (Scanhintergrund weg).
  2. Schräglage messen; nur korrigieren, wenn |Winkel| >= min_deg.
  3. Hintergrund-Normalisierung (Division durch geschätzten Papierton):
     entfernt Vergilbung, Bundschatten, Belichtungsverlauf. Keine Schwelle,
     Graustufen-Kantenglättung bleibt erhalten.
  4. Tonwertkurve: Schwarz-/Weißpunkt aus Seitenstatistik, weiches Knie
     oberhalb des Papiertons (unterdrückt Durchschlag/Stockflecken, ohne
     Schrift zu binarisieren).
  5. Optional: isolierte Staubpunkte entfernen (konservativ, jede entfernte
     Komponente wird mit Koordinaten protokolliert).
  6. Optional: farbige Stempel nur dort entfernen, wo kein schwarzer Druck liegt.

Keine Hochskalierung, keine KI, keine Rekonstruktion von Inhalten.
"""
from __future__ import annotations

import cv2
import numpy as np

from .analyze import estimate_background, paper_region, ink_mask, stamp_mask, components


DEFAULTS = {
    "deskew": True,
    "deskew_max_deg": 2.0,
    "deskew_step_deg": 0.05,
    "deskew_min_deg": 0.08,
    "white_pct": 90.0,      # Perzentil des normalisierten Papiers -> Weiß
    "black_pct": 2.0,       # Perzentil der Tintenpixel -> Schwarz
    "black_floor": 0.0,
    "gamma": 1.0,
    "knee_start": 0.86,     # ab hier weich auf Papierweiß ziehen (normalisierter Wert nach Kurve)
    "despeckle": False,
    "despeckle_max_mm": 0.30,   # Kantenlänge der größten entfernbaren Komponente
    "despeckle_isolation_mm": 1.2,
    "remove_stamps": False,
    "stamp_protect_v": 70,      # Farbscan-Helligkeit darunter = schwarzer Druck, bleibt
    "stamp_protect_sat": 50,    # unbunte dunkle Pixel = schwarzer Druck, bleibt
}


def measure_skew(gray: np.ndarray, max_deg: float, step: float) -> float:
    """Projektionsprofil-Methode auf verkleinerter Tintenmaske. Grad, positiv = gegen Uhrzeigersinn."""
    h, w = gray.shape
    sc = 1000 / max(h, w)
    small = cv2.resize(gray, (int(w * sc), int(h * sc)), interpolation=cv2.INTER_AREA)
    m = ink_mask(small).astype(np.float32)
    ch, cw = m.shape
    best, best_a = -1.0, 0.0
    for a in np.arange(-max_deg, max_deg + 1e-9, step):
        M = cv2.getRotationMatrix2D((cw / 2, ch / 2), a, 1.0)
        r = cv2.warpAffine(m, M, (cw, ch), flags=cv2.INTER_LINEAR, borderValue=0)
        prof = r.sum(axis=1)
        v = float(np.var(prof))
        if v > best:
            best, best_a = v, float(a)
    return round(best_a, 3)


def rotate(gray: np.ndarray, deg: float, fill: int = 255) -> np.ndarray:
    h, w = gray.shape
    M = cv2.getRotationMatrix2D((w / 2, h / 2), deg, 1.0)
    return cv2.warpAffine(gray, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=fill)


def tone_curve(norm: np.ndarray, ink: np.ndarray, p: dict) -> tuple[np.ndarray, dict]:
    paper = norm[~ink]
    wp = float(np.percentile(paper, p["white_pct"])) if paper.size else 1.0
    bp = float(np.percentile(norm[ink], p["black_pct"])) if ink.any() else 0.0
    bp = min(bp, wp - 0.2)
    x = np.clip((norm - bp) / (wp - bp), 0, 1)
    if p["gamma"] != 1.0:
        x = x ** p["gamma"]
    k = p["knee_start"]
    if k < 1.0:
        hi = x > k
        t = (x[hi] - k) / (1 - k)
        x[hi] = k + (1 - k) * (1 - (1 - t) ** 3)  # stetig, monoton, Richtung Weiß gebogen
        x = np.where(x >= 0.985, 1.0, x)
    x = p["black_floor"] + (1 - p["black_floor"]) * x
    return x, {"white_point_norm": round(wp, 4), "black_point_norm": round(bp, 4)}


def despeckle(img: np.ndarray, px_per_mm: float, p: dict) -> tuple[np.ndarray, list]:
    """Entfernt nur winzige, isolierte dunkle Komponenten. Gibt Protokoll zurück."""
    dark = img < 160
    max_side = max(1, int(p["despeckle_max_mm"] * px_per_mm))
    iso = int(p["despeckle_isolation_mm"] * px_per_mm)
    lab, stats, _, keep = components(dark, 1)
    small = [i for i in keep if stats[i, 2] <= max_side and stats[i, 3] <= max_side]
    if not small:
        return img, []
    big_mask = np.zeros(dark.shape, np.uint8)
    small_set = set(small)
    for i in keep:
        if i not in small_set:
            big_mask[lab == i] = 1
    near_big = cv2.dilate(big_mask, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * iso + 1, 2 * iso + 1)))
    out = img.copy()
    log = []
    for i in small:
        x, y, bw, bh, a = stats[i]
        if near_big[y:y + bh, x:x + bw].any():
            continue  # nahe an Schrift/Zeichnung -> könnte Punkt, Diakritikum, Teil eines Symbols sein
        sel = lab[y:y + bh, x:x + bw] == i
        out[y:y + bh, x:x + bw][sel] = 255
        log.append([int(x), int(y), int(bw), int(bh), int(a)])
    return out, log


def restore_page(gray: np.ndarray, rgb: np.ndarray | None, params: dict, px_per_mm_hint: float | None = None):
    p = {**DEFAULTS, **(params or {})}
    rec: dict = {"params": p}
    x0, y0, x1, y1 = paper_region(gray)
    rec["paper_box"] = [x0, y0, x1, y1]
    g = gray[y0:y1, x0:x1]
    c = rgb[y0:y1, x0:x1] if rgb is not None else None
    angle = 0.0
    if p["deskew"]:
        angle = measure_skew(g, p["deskew_max_deg"], p["deskew_step_deg"])
        if abs(angle) >= p["deskew_min_deg"]:
            g = rotate(g, angle)
            if c is not None:
                c = np.dstack([rotate(c[..., k], angle) for k in range(3)])
        else:
            angle = 0.0
    if "deskew_force_deg" in p:
        angle = float(p["deskew_force_deg"])
        g = rotate(gray[y0:y1, x0:x1], angle)
    rec["deskew_deg"] = angle
    bg = estimate_background(g)
    norm = np.clip(g.astype(np.float32) / bg, 0, 1.2)
    ink = ink_mask(g, bg)
    x, curve = tone_curve(norm, ink, p)
    rec.update(curve)
    out = (x * 255).round().astype(np.uint8)
    ppm = px_per_mm_hint or out.shape[0] / 280.0
    if p["remove_stamps"] and c is not None:
        sm = stamp_mask(c)
        hsv = cv2.cvtColor(c, cv2.COLOR_RGB2HSV)
        protect = (hsv[..., 2] < p["stamp_protect_v"]) | ((hsv[..., 1] < p["stamp_protect_sat"]) & (out < 128))
        # Stempelpixel, die nach Kurve nicht tiefschwarz sind -> Papierweiß
        sm_d = cv2.dilate(sm.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
        kill = sm_d & ~protect
        out[kill] = 255
        rec["stamp_pixels_removed"] = int(kill.sum())
        rec["stamp_pixels_protected"] = int((sm_d & protect).sum())
    if p["despeckle"]:
        out, log = despeckle(out, ppm, p)
        rec["despeckle_removed"] = log
    return out, rec
