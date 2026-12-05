"""Satzspiegel und PDF-Montage für restaurierte Seiten.

Prinzip: Jede Originalseite wird über ihre physische Papierhöhe skaliert
(gleicher Maßstab für alle Seiten -> gleiche Schriftgröße, auch wenn die
Scans unterschiedlich groß sind). Der Inhaltsrahmen wird horizontal im
Satzspiegel zentriert; vertikal bleibt der historische Abstand zum oberen
Papierrand relativ zum Standardrahmen erhalten (Kapitelanfänge behalten ihren
Vorschlag), kleine Scan-Schwankungen werden eingerastet.

Geometrie ist VORLÄUFIG, bis commerce/print-spec.json bestätigt ist.
"""
from __future__ import annotations

import io
from dataclasses import dataclass

import fitz
import numpy as np
from PIL import Image

PT = 72.0


@dataclass
class Geometry:
    trim_w: float
    trim_h: float
    bleed: float
    top: float
    bottom: float
    inner: float
    outer: float

    @property
    def page_w(self):
        return self.trim_w + 2 * self.bleed

    @property
    def page_h(self):
        return self.trim_h + 2 * self.bleed

    @property
    def live_w(self):
        return self.trim_w - self.inner - self.outer

    @property
    def live_h(self):
        return self.trim_h - self.top - self.bottom

    def live_x0(self, recto: bool) -> float:
        return self.bleed + (self.inner if recto else self.outer)


def geometry_from_config(cfg: dict) -> Geometry:
    p = cfg["print"]
    return Geometry(p["trim_w_in"], p["trim_h_in"], p.get("bleed_in", 0.0), p["margin_top_in"],
                    p["margin_bottom_in"], p["margin_inner_in"], p["margin_outer_in"])


def strict_ink_bbox(img: np.ndarray, fallback, level: int = 128, min_px: int = 12,
                    speck_px: int = 80, speck_gap_frac: float = 0.04, drop_border_touching: bool = True):
    """Inhaltsrahmen nur aus klar gedruckter Tinte (dunkler als level, Komponente >= min_px).

    Für Textseiten: Krümel, Stockflecken-Reste und Schattenstreifen am Rand blähen den
    Analyse-Rahmen sonst auf und verkleinern den Satzmaßstab des ganzen Buchs.
    Ignoriert werden nur (a) Komponenten, die den Scanrand berühren, und (b) kleine Flecken
    (< speck_px) mehr als speck_gap_frac·Bildhöhe (ca. 1 cm am Original) außerhalb des
    Rahmens der großen Komponenten. Was außerhalb landet, protokolliert der Build als
    ink_outside_crop_px. Liegt nichts Dunkles vor, bleibt der Analyse-Rahmen."""
    import cv2
    H, W = img.shape[:2]
    m = (img < level).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    ids = np.arange(1, n)[st[1:, 4] >= min_px]
    s = st[1:][st[1:, 4] >= min_px]
    if len(s) == 0:
        return fallback
    x1s, y1s = s[:, 0] + s[:, 2], s[:, 1] + s[:, 3]
    border = (s[:, 0] <= 2) | (s[:, 1] <= 2) | (x1s >= W - 2) | (y1s >= H - 2)
    if not drop_border_touching:  # Tafeln: Inhalt kann die Scankante berühren (I-008) und bleibt,
        # außer gerade Papierkantenlinien: randparallel, lang, schmal, Mittellinie ohne Krümmung
        border[:] = False
        for i, (x, y, bw, bh, _) in enumerate(s):
            touch = x <= 2 or y <= 2 or x + bw >= W - 2 or y + bh >= H - 2
            vert = bh >= 5 * bw
            if not touch or max(bw, bh) < 0.08 * (H if vert else W) or min(bw, bh) > 0.015 * min(W, H):
                continue
            ys_, xs_ = np.nonzero(lab[y:y + bh, x:x + bw] == ids[i])
            along, across = (ys_, xs_) if vert else (xs_, ys_)
            bins = np.linspace(along.min(), along.max() + 1, 9)
            centers = [across[(along >= b0) & (along < b1)].mean() for b0, b1 in zip(bins[:-1], bins[1:])
                       if ((along >= b0) & (along < b1)).any()]
            if len(centers) >= 4 and (max(centers) - min(centers)) <= 0.004 * min(W, H):
                border[i] = True
    e = 0.02 * min(W, H)  # dünne Scankanten-Fragmente (gestrichelte Linien) nahe am Rand
    lo, hi = np.minimum(s[:, 2], s[:, 3]), np.maximum(s[:, 2], s[:, 3])
    thin = (lo <= 0.004 * min(W, H)) & (hi >= 4 * lo)
    border |= thin & ((s[:, 0] < e) | (s[:, 1] < e) | (x1s > W - e) | (y1s > H - e))
    s, x1s, y1s = s[~border], x1s[~border], y1s[~border]
    if len(s) == 0:
        return fallback
    big = s[:, 4] >= speck_px
    if speck_px > 0 and big.any():
        bx0, by0 = s[big, 0].min(), s[big, 1].min()
        bx1, by1 = x1s[big].max(), y1s[big].max()
        gy = speck_gap_frac * H          # oben/unten großzügig: Bogensignaturen, Kustoden
        gx = 0.3 * speck_gap_frac * H    # seitlich eng: dort sitzen nur Krümel und Stockflecken
        near = ((s[:, 0] >= bx0 - gx) & (x1s <= bx1 + gx) & (s[:, 1] >= by0 - gy) & (y1s <= by1 + gy))
        keep = big | near
        s, x1s, y1s = s[keep], x1s[keep], y1s[keep]
    return (int(s[:, 0].min()), int(s[:, 1].min()), int(x1s.max()), int(y1s.max()))


def components_cut_by(img: np.ndarray, bbox, level: int = 128, min_px: int = 150):
    """Sicherung für manuelle Zuschnitte: Druck-Komponenten, die die Rahmenkante kreuzen
    (teils innen, teils außen). Komponenten, die den Scanrand berühren (Papierkanten-Linien, oft mit
    Nachbarlinien verschmolzen), zählen nicht; die Streifen sind deshalb zusätzlich von Hand gesichtet."""
    import cv2
    x0, y0, x1, y1 = bbox
    H, W = img.shape[:2]
    n, _, st, _ = cv2.connectedComponentsWithStats((img < level).astype(np.uint8), 8)
    out = []
    for x, y, w, h, a in st[1:]:
        if a < min_px or x <= 2 or y <= 2 or x + w >= W - 2 or y + h >= H - 2:
            continue
        inside = x < x1 and x + w > x0 and y < y1 and y + h > y0
        fully = x >= x0 and y >= y0 and x + w <= x1 and y + h <= y1
        if inside and not fully:
            out.append((int(x), int(y), int(w), int(h), int(a)))
    return out


def plan_scale(pages: list[dict], geo: Geometry, pct: float = 95.0, pad_in: float = 0.0) -> dict:
    """Bestimmt K = virtuelle Papierhöhe in Zoll, sodass der Standard-Inhaltsrahmen passt."""
    full = [p for p in pages if p["class"] == "content" and p["bbox"]]
    hr = np.array([(p["bbox"][3] - p["bbox"][1]) / p["paper_h"] for p in full])
    wr = np.array([(p["bbox"][2] - p["bbox"][0]) / p["paper_h"] for p in full])
    tr = np.array([p["bbox"][1] / p["paper_h"] for p in full])
    h_std, w_std = float(np.percentile(hr, pct)), float(np.percentile(wr, pct))
    K = min((geo.live_h - 2 * pad_in) / h_std, (geo.live_w - 2 * pad_in) / w_std)  # Zuschnittrand passt mit hinein
    tall = hr >= np.percentile(hr, 50)
    return {"K_in": K, "h_ratio_std": h_std, "w_ratio_std": w_std,
            "top_ratio_ref": float(np.median(tr[tall])) if tall.any() else float(np.median(tr))}


def place(page: dict, plan: dict, geo: Geometry, recto: bool, snap_in: float = 0.12) -> dict:
    """Berechnet Zielrechteck (Zoll, inkl. Beschnittversatz) für den Inhaltsrahmen."""
    x0, y0, x1, y1 = page["bbox"]
    s = plan["K_in"] / page["paper_h"]  # Zoll pro Pixel
    w, h = (x1 - x0) * s, (y1 - y0) * s
    fit = 1.0
    if w > geo.live_w or h > geo.live_h:
        fit = min(geo.live_w / w, geo.live_h / h)
        w, h, s = w * fit, h * fit, s * fit
    lx = geo.live_x0(recto)
    rx = lx + (geo.live_w - w) / 2
    off = (y0 / page["paper_h"] - plan["top_ratio_ref"]) * plan["K_in"]
    if abs(off) < snap_in:
        off = 0.0
    if page["class"] in ("sparse",) and page.get("center_vertical"):
        ry = geo.bleed + geo.top + (geo.live_h - h) / 2
    else:
        ry = geo.bleed + geo.top + max(0.0, off)
    ry = min(ry, geo.bleed + geo.top + geo.live_h - h)
    return {"rect_in": [rx, ry, rx + w, ry + h], "in_per_px": s, "eff_dpi": 1.0 / s,
            "fit_reduction": fit, "v_offset_in": off}


def encode(img: np.ndarray, mode: str, quality: int) -> bytes:
    im = Image.fromarray(img, "L")
    buf = io.BytesIO()
    if mode == "jpeg":
        im.save(buf, "JPEG", quality=quality, optimize=True)
    else:
        im.save(buf, "PNG", optimize=True)
    return buf.getvalue()


def new_page(doc: fitz.Document, geo: Geometry) -> fitz.Page:
    page = doc.new_page(width=geo.page_w * PT, height=geo.page_h * PT)
    if geo.bleed > 0:
        b = geo.bleed * PT
        trim = fitz.Rect(b, b, (geo.page_w - geo.bleed) * PT, (geo.page_h - geo.bleed) * PT)
        page.set_trimbox(trim)
        page.set_bleedbox(page.mediabox)
    return page


def add_image(page: fitz.Page, rect_in, data: bytes) -> None:
    r = fitz.Rect(*(v * PT for v in rect_in))
    page.insert_image(r, stream=data, keep_proportion=False)
