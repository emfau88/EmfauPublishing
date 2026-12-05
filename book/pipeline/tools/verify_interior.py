"""Nachweis Vollständigkeit/Reihenfolge: jede Scanseite des fertigen Innenteils gegen ihren Original-Scan.

Für jede Seite aus build-log.json mit Canvas: Innenteilseite rendern, Original-Scan laden,
per ORB+RANSAC registrieren (match.verify_pair) und messen: NCC, Maßstab, printed_lost (gedruckte Tinte des Originals außerhalb der Seite = abgeschnitten),
printed_missing (gedruckte Tinte, die im Ergebnis fehlt). Reihenfolge: Canvas-Nummern müssen streng steigen.
Ergebnis: CSV + Zusammenfassung.

python tools/verify_interior.py --config config/key-of-solomon-1889.toml --out local-artifacts/book/interior-verification.csv
"""
import argparse
import csv
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
import pymupdf as fitz
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from emfau_pipeline.common import load_config  # noqa: E402
from emfau_pipeline.match import verify_pair  # noqa: E402

G = {}


def init(pdf, files):
    G["doc"] = fitz.open(pdf)
    G["files"] = files


def one(rec):
    p = G["doc"][rec["out_page"] - 1]
    pix = p.get_pixmap(dpi=200, clip=p.trimbox, colorspace=fitz.csGRAY)
    new = np.frombuffer(pix.samples, np.uint8).reshape(pix.h, pix.w)
    orig = np.asarray(Image.open(G["files"][rec["canvas"] - 1]).convert("L"))
    v = verify_pair(orig, new, printed=True)
    return {"out_page": rec["out_page"], "canvas": rec["canvas"], "disposition": rec["disposition"],
            **{k: (round(v[k], 4) if isinstance(v.get(k), float) else v.get(k)) for k in ("ncc", "scale", "printed_lost", "printed_missing", "inliers")}}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", required=True, type=Path)
    ap.add_argument("--out", required=True, type=Path)
    ap.add_argument("--jobs", type=int, default=4)
    a = ap.parse_args()
    cfg = load_config(a.config)
    root = Path(os.environ.get("EMFAU_PROJECT_ROOT") or (a.config.parent / cfg["paths"]["root"]).resolve())
    work = root / cfg["paths"]["work"]
    files = sorted(str(f) for f in (root / cfg["paths"]["original_images"]).glob("*.jpg"))
    log = json.loads((work / "build-log.json").read_text())["pages"]
    recs = [r for r in log if r.get("canvas") and r["disposition"] in ("keep", "keep_plate")]
    pdf = str(work / cfg["print"]["output_name"])
    with ProcessPoolExecutor(a.jobs, initializer=init, initargs=(pdf, files)) as ex:
        rows = list(ex.map(one, recs))
    with open(a.out, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]))
        w.writeheader(); w.writerows(rows)
    canv = [r["canvas"] for r in log if r.get("canvas")]
    order_ok = all(b > a_ for a_, b in zip(canv, canv[1:]))
    ncc = np.array([r["ncc"] for r in rows if r["ncc"] is not None])
    lost = np.array([r["printed_lost"] for r in rows if r["printed_lost"] is not None])
    miss = np.array([r["printed_missing"] for r in rows if r["printed_missing"] is not None])
    print(f"Seiten geprüft: {len(rows)} | Reihenfolge streng steigend: {order_ok} | "
          f"NCC min {ncc.min():.3f} median {np.median(ncc):.3f} | printed_lost max {lost.max():.5f} | "
          f"printed_missing max {miss.max():.5f}")
    for key in ("printed_lost", "printed_missing"):
        for r in sorted(rows, key=lambda r: -(r[key] or 0))[:5]:
            print(f"  höchster {key}:", r)


if __name__ == "__main__":
    main()
