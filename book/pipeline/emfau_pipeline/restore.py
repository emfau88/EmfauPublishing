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
    "edge_band_clean": True,    # Schatten-/Kantenstreifen an den Bildrändern entfernen
    "edge_band_max_frac": 0.08, # max. Breite des Streifens relativ zur Seitenbreite/-höhe
    "edge_band_median": 232,    # Spalte/Zeile gilt als Schatten, wenn ihr Median dunkler ist
    "erase_boxes": [],          # [[x0,y0,x1,y1], ...] relativ (0..1) zur zugeschnittenen Seite
    "crop_inset_px": None,      # [l, t, r, b] Pixel; nur für den Satz (run.py build), Restaurierung unberührt
    "edge_shadow_flatten": False,  # Restschatten im Randband per Flachfeld aufhellen (Tinte bleibt proportional)
    "edge_shadow_band_frac": 0.06,
    "edge_shadow_block_mm": 20.0,  # Blocklänge entlang des Randes für den Median
    "stamp_protect_v": 70,      # Farbscan-Helligkeit darunter = schwarzer Druck, bleibt
    "stamp_protect_sat": 50,    # unbunte dunkle Pixel = schwarzer Druck, bleibt
}


def _band_background(strip: np.ndarray, block: int) -> np.ndarray:
    """Hintergrund eines Randstreifens entlang seiner Länge (Achse 0): Median je Spalte in Blöcken.
    Striche sind entlang des Bundes kurz und fallen aus dem Median; ein langer, durchgehender
    dunkler Strich bleibt dunkel (Hintergrund < 150) und wird deshalb nicht verändert."""
    n = strip.shape[0]
    nb = max(1, n // block)
    meds = np.stack([np.median(strip[i * n // nb:(i + 1) * n // nb], axis=0) for i in range(nb)])
    bg = cv2.resize(meds.astype(np.float32), (strip.shape[1], n), interpolation=cv2.INTER_LINEAR)
    return cv2.GaussianBlur(bg, (0, 0), 1.5)


def flatten_edge_shadow(gray: np.ndarray, band_frac: float, block_px: int) -> tuple[np.ndarray, dict]:
    """Restschatten (Bund, Scankante) im äußeren Randband aufhellen, ohne Striche zu verändern.

    Hintergrund je Randstreifen = spaltenweiser Median in Blöcken entlang des Randes.
    Danach g' = g · 255 / Hintergrund, nur wo der Hintergrund heller Grauschleier ist (168-250).
    Kantenglättung bleibt proportional erhalten. Nichts wird gezeichnet oder entfernt."""
    h, w = gray.shape
    bx, by = int(w * band_frac), int(h * band_frac)
    bg = np.full(gray.shape, 255.0, np.float32)
    bg[:, :bx] = np.minimum(bg[:, :bx], _band_background(gray[:, :bx], block_px))
    bg[:, w - bx:] = np.minimum(bg[:, w - bx:], _band_background(gray[:, w - bx:], block_px))
    bg[:by, :] = np.minimum(bg[:by, :], _band_background(gray[:by, :].T, block_px).T)
    bg[h - by:, :] = np.minimum(bg[h - by:, :], _band_background(gray[h - by:, :].T, block_px).T)
    sel = (bg < 250) & (bg >= 168)  # nur heller Grauschleier (gemessen 170-230); dunklerer Hintergrund = Druck, bleibt
    out = gray.astype(np.float32)
    out[sel] = np.clip(out[sel] * 255.0 / bg[sel], 0, 255)
    res = out.astype(np.uint8)
    band = bg < 255
    return res, {"px_adjusted": int(sel.sum()), "min_background": float(bg[sel].min()) if sel.any() else None,
                 "ink_px_band_before": int(((gray < 128) & band).sum()),
                 "ink_px_band_after": int(((res < 128) & band).sum())}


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


def clean_edge_bands(img: np.ndarray, max_frac: float, med_thr: int) -> tuple[np.ndarray, dict]:
    """Entfernt durchgehende graue Streifen an den Bildrändern (Bundschatten, Schnittkanten).

    Eine Randspalte gilt als Streifen, wenn ihr Median dunkler als med_thr ist;
    Textspalten haben Median Papierweiß. Es wird nur der zusammenhängende Streifen
    vom Rand nach innen bearbeitet. Wie viele sehr dunkle Pixel (<80) dabei
    betroffen sind, wird protokolliert (Hinweis auf möglichen Inhalt im Schatten).
    """
    out = img.copy()
    h, w = img.shape
    log = {}
    for side in ("left", "right", "top", "bottom"):
        if side in ("left", "right"):
            med = np.median(img, axis=0)
            n_max = int(max_frac * w)
            idx = range(n_max) if side == "left" else range(w - 1, w - 1 - n_max, -1)
        else:
            med = np.median(img, axis=1)
            n_max = int(max_frac * h)
            idx = range(n_max) if side == "top" else range(h - 1, h - 1 - n_max, -1)
        band = []
        for i in idx:
            if med[i] < med_thr:
                band.append(i)
            else:
                break
        if band:
            lo, hi = min(band), max(band) + 1
            sl = (slice(None), slice(lo, hi)) if side in ("left", "right") else (slice(lo, hi), slice(None))
            very_dark = int((out[sl] < 80).sum())
            region = out[sl]
            region[region >= 110] = 255  # nur Grauschleier; dunkle Linien/Schrift im Streifen bleiben stehen
            log[side] = {"px": hi - lo, "very_dark_px_kept": very_dark}
    return out, log


def remove_edge_lines(img: np.ndarray, thin_frac: float = 0.006, long_frac: float = 0.10) -> tuple[np.ndarray, list]:
    """Entfernt dünne, lange Linien, die PARALLEL an einer Bildkante liegen und sie berühren
    (Blattkante/Scannerkante). Linien quer zur Kante (z. B. angeschnittene Figuren) bleiben."""
    h, w = img.shape
    dark = img < 170
    lab, stats, _, keep = components(dark, 1)
    out, log = img.copy(), []
    edge_tol = max(3, int(0.004 * min(h, w)))
    for i in keep:
        x, y, bw, bh, a = stats[i]
        vert = bw <= thin_frac * w and bh >= long_frac * h and (x <= edge_tol or x + bw >= w - edge_tol)
        horiz = bh <= thin_frac * h and bw >= long_frac * w and (y <= edge_tol or y + bh >= h - edge_tol)
        if vert or horiz:
            sel = lab[y:y + bh, x:x + bw] == i
            out[y:y + bh, x:x + bw][sel] = 255
            log.append([int(x), int(y), int(bw), int(bh)])
    return out, log


def erase_in_boxes(img: np.ndarray, boxes) -> tuple[np.ndarray, list]:
    """Entfernt nur dunkle Komponenten, die VOLLSTÄNDIG im Kasten liegen.

    Alles, was die Kastengrenze berührt (z. B. angrenzender Druck), bleibt.
    So kann ein Kasten großzügig gesetzt werden, ohne historische Substanz zu
    gefährden. Protokolliert Anzahl entfernter und geschützter Komponenten.
    """
    h, w = img.shape
    out = img.copy()
    dark = img < 200
    lab, stats, _, keep = components(dark, 1)
    log = []
    for b in boxes:
        X0, Y0, X1, Y1 = int(b[0] * w), int(b[1] * h), int(b[2] * w), int(b[3] * h)
        removed = protected = 0
        for i in keep:
            x, y, bw, bh, a = stats[i]
            if x >= X0 and y >= Y0 and x + bw <= X1 and y + bh <= Y1:
                sel = lab[y:y + bh, x:x + bw] == i
                out[y:y + bh, x:x + bw][sel] = 255
                removed += 1
            elif x < X1 and x + bw > X0 and y < Y1 and y + bh > Y0:
                protected += 1
        # helle Reste (Stempel-Halbtöne) im Kasten auf Papierweiß, aber nur wo keine geschützte Komponente liegt
        region = out[Y0:Y1, X0:X1]
        prot_mask = np.zeros(region.shape, bool)
        for i in keep:
            x, y, bw, bh, a = stats[i]
            if not (x >= X0 and y >= Y0 and x + bw <= X1 and y + bh <= Y1) and x < X1 and x + bw > X0 and y < Y1 and y + bh > Y0:
                prot_mask |= (lab[Y0:Y1, X0:X1] == i)
        region[(region >= 200) & ~prot_mask] = 255
        log.append({"box_px": [X0, Y0, X1, Y1], "removed_components": removed, "protected_components": protected})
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
    if p["edge_band_clean"]:
        out, blog = clean_edge_bands(out, p["edge_band_max_frac"], p["edge_band_median"])
        rec["edge_bands"] = blog
        out, llog = remove_edge_lines(out)
        rec["edge_lines_removed"] = llog
    if p["edge_shadow_flatten"]:
        ppm = out.shape[0] / 260.0  # Papierhöhe der Ausgabe 1889 ca. 26 cm (Wellcome: 26 cm)
        out, slog = flatten_edge_shadow(out, p["edge_shadow_band_frac"], int(p["edge_shadow_block_mm"] * ppm))
        rec["edge_shadow"] = slog
    if p["erase_boxes"]:
        out, elog = erase_in_boxes(out, p["erase_boxes"])
        rec["erase_boxes_log"] = elog
    if p["despeckle"]:
        out, log = despeckle(out, ppm, p)
        rec["despeckle_removed"] = log
    return out, rec
