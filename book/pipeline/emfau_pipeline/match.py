"""Automatische Seitenzuordnung Original <-> bearbeitete Fassung.

Hilfsmittel, kein Urteil: jede Zuordnung wird zusätzlich visuell geprüft.
Merkmal = normalisiertes Tintenbild des Inhaltsrahmens (Thumbnail) plus
Zeilenprofil. Zuordnung = monotones Alignment (Needleman-Wunsch) mit
Lückenstrafe; zusätzlich globaler Bestwert zur Erkennung von Vertauschungen.
"""
from __future__ import annotations

import cv2
import numpy as np

from .analyze import estimate_background, paper_region, ink_mask, content_bbox

TW, TH = 48, 64


def page_feature(gray: np.ndarray) -> dict:
    x0, y0, x1, y1 = paper_region(gray)
    pg = gray[y0:y1, x0:x1]
    bg = estimate_background(pg)
    norm = np.clip(pg.astype(np.float32) / bg, 0, 1)
    ink = ink_mask(pg, bg)
    ph, pw = pg.shape
    m = int(0.03 * min(ph, pw))
    ink[:m] = ink[-m:] = False
    ink[:, :m] = ink[:, -m:] = False
    bb = content_bbox(ink, max(4, (pw // 800) ** 2), m)
    blank = bb is None or ink.mean() < 0.0008
    if bb is None:
        bb = (m, m, pw - m, ph - m)
    crop = 1.0 - norm[bb[1]:bb[3], bb[0]:bb[2]]
    thumb = cv2.resize(crop, (TW, TH), interpolation=cv2.INTER_AREA).ravel()
    prof = cv2.resize(crop.mean(axis=1, keepdims=True), (1, 128), interpolation=cv2.INTER_AREA).ravel()
    aspect = (bb[2] - bb[0]) / max(1, bb[3] - bb[1])
    return {"thumb": _z(thumb), "prof": _z(prof), "aspect": aspect, "blank": blank}


def _z(v: np.ndarray) -> np.ndarray:
    v = v.astype(np.float32) - v.mean()
    n = np.linalg.norm(v)
    return v / n if n > 1e-6 else v


def similarity(a: dict, b: dict) -> float:
    if a["blank"] and b["blank"]:
        return 0.6  # Leerseiten sind untereinander nicht unterscheidbar
    if a["blank"] != b["blank"]:
        return -0.5
    s = 0.7 * float(a["thumb"] @ b["thumb"]) + 0.3 * float(a["prof"] @ b["prof"])
    ar = min(a["aspect"], b["aspect"]) / max(a["aspect"], b["aspect"])
    return s * (0.5 + 0.5 * ar)


def align(src: list[dict], dst: list[dict], gap: float = 0.35):
    n, m = len(src), len(dst)
    S = np.array([[similarity(a, b) for b in dst] for a in src], dtype=np.float32)
    M = np.zeros((n + 1, m + 1), np.float32)
    P = np.zeros((n + 1, m + 1), np.int8)  # 0 diag, 1 up (src gelöscht), 2 left (dst eingefügt)
    M[1:, 0] = -gap * np.arange(1, n + 1)
    M[0, 1:] = -gap * np.arange(1, m + 1)
    P[1:, 0] = 1
    P[0, 1:] = 2
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            c = (M[i - 1, j - 1] + S[i - 1, j - 1], M[i - 1, j] - gap, M[i, j - 1] - gap)
            k = int(np.argmax(c))
            M[i, j], P[i, j] = c[k], k
    pairs = []
    i, j = n, m
    while i > 0 or j > 0:
        k = P[i, j]
        if k == 0:
            pairs.append((i - 1, j - 1, float(S[i - 1, j - 1])))
            i, j = i - 1, j - 1
        elif k == 1:
            pairs.append((i - 1, None, None))
            i -= 1
        else:
            pairs.append((None, j - 1, None))
            j -= 1
    pairs.reverse()
    return pairs, S


def confidence(score: float | None, both_blank: bool) -> str:
    if score is None:
        return "n/a"
    if both_blank:
        return "low_blank"
    if score >= 0.80:
        return "high"
    if score >= 0.55:
        return "medium"
    return "low"


def verify_pair(orig: np.ndarray, other: np.ndarray, work_h: int = 1400, printed: bool = False) -> dict:
    """Geometrische Verifikation einer Zuordnung.

    Registriert das Original per ORB-Merkmalen + RANSAC (Ähnlichkeitstransformation)
    auf die andere Fassung und misst danach:
      ncc          – Korrelation der Tintenbilder nach Registrierung (Inhaltsgleichheit)
      scale        – Maßstab Original -> andere Fassung
      ink_lost     – Anteil der Original-Tinte, die außerhalb der anderen Fassung landet
                     (= abgeschnittener Inhalt), bzw. dort fehlt
      ink_missing  – Anteil Original-Tinte, an deren Position die andere Fassung hell ist
    """
    def prep(g):
        s = work_h / g.shape[0]
        g2 = cv2.resize(g, (int(g.shape[1] * s), work_h), interpolation=cv2.INTER_AREA)
        bg = estimate_background(g2)
        n = np.clip(g2.astype(np.float32) / bg, 0, 1)
        return g2, n, s

    go, no, so = prep(orig)
    gt, nt, st = prep(other)
    orb = cv2.ORB_create(6000)
    ko, do = orb.detectAndCompute(go, None)
    kt, dt = orb.detectAndCompute(gt, None)
    res = {"ncc": None, "scale": None, "ink_lost": None, "ink_missing": None, "inliers": 0}
    if do is None or dt is None or len(ko) < 20 or len(kt) < 20:
        return res
    bf = cv2.BFMatcher(cv2.NORM_HAMMING)
    raw = bf.knnMatch(do, dt, k=2)
    good = [m for m, n2 in (p for p in raw if len(p) == 2) if m.distance < 0.75 * n2.distance]
    if len(good) < 15:
        return res
    src = np.float32([ko[m.queryIdx].pt for m in good])
    dst = np.float32([kt[m.trainIdx].pt for m in good])
    M, inl = cv2.estimateAffinePartial2D(src, dst, method=cv2.RANSAC, ransacReprojThreshold=4.0)
    if M is None:
        return res
    res["inliers"] = int(inl.sum())
    H, W = nt.shape
    warped = cv2.warpAffine(1 - no, M, (W, H), flags=cv2.INTER_LINEAR, borderValue=0)
    ink_o = (1 - no) > 0.28
    total = float(ink_o.sum())
    # Original-Tinte, die außerhalb des Zielbildes landet
    ones = np.ones_like(no)
    inside = cv2.warpAffine(ones * ink_o, M, (W, H), flags=cv2.INTER_NEAREST, borderValue=0).sum()
    res["ink_lost"] = round(1 - float(inside) / total, 4) if total else 0.0
    ink_w = warped > 0.28
    if ink_w.sum():
        tgt_dark = cv2.dilate(((1 - nt) > 0.18).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
        res["ink_missing"] = round(float((ink_w & ~tgt_dark).sum() / ink_w.sum()), 4)
    a = warped - warped.mean()
    b = (1 - nt) - (1 - nt).mean()
    res["ncc"] = round(float((a * b).sum() / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9)), 4)
    res["scale"] = round(float(np.hypot(M[0, 0], M[0, 1])) * so / st, 4)
    if printed:
        # Nur klar gedruckte Tinte des Originals (dunkel, nicht am Scanrand, nicht winzig):
        # Scanhintergrund, Bundschatten und Papierkanten zählen hier nicht als Inhalt.
        pm = ((no < 0.5).astype(np.uint8))
        n, lab, sts, _ = cv2.connectedComponentsWithStats(pm, 8)
        h0, w0 = pm.shape
        okc = np.zeros(n, bool)
        for i in range(1, n):
            x, y, bw, bh, a = sts[i]
            okc[i] = a >= 6 and x > 2 and y > 2 and x + bw < w0 - 2 and y + bh < h0 - 2
        pr = okc[lab]
        ys, xs = np.nonzero(pr)
        if len(xs) == 0:
            res["printed_lost"] = res["printed_missing"] = 0.0
        else:
            # Punktweise abbilden (flächentreu gezählt, unabhängig vom Maßstab)
            tx = M[0, 0] * xs + M[0, 1] * ys + M[0, 2]
            ty = M[1, 0] * xs + M[1, 1] * ys + M[1, 2]
            inside = (tx >= 0) & (ty >= 0) & (tx < W) & (ty < H)
            res["printed_lost"] = round(1 - float(inside.mean()), 5)
            tgt = cv2.dilate(((1 - nt) > 0.18).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
            hit = tgt[ty[inside].astype(int), tx[inside].astype(int)]
            res["printed_missing"] = round(1 - float(hit.mean()), 5) if hit.size else 0.0
    return res
