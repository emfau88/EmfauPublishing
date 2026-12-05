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
