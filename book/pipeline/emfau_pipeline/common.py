"""Gemeinsame Hilfsfunktionen: Hashes, Bild-I/O, Konfiguration."""
from __future__ import annotations

import hashlib
import json
import tomllib
from pathlib import Path

import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = 400_000_000

MM_PER_IN = 25.4


def sha256(path: Path, chunk: int = 1 << 20) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while b := f.read(chunk):
            h.update(b)
    return h.hexdigest()


def load_config(path: Path) -> dict:
    with open(path, "rb") as f:
        return tomllib.load(f)


def read_rgb(path: Path) -> np.ndarray:
    return np.asarray(Image.open(path).convert("RGB"))


def read_gray(path: Path) -> np.ndarray:
    """Luminanz nach ITU-R 601 (wie PIL 'L'), uint8."""
    return np.asarray(Image.open(path).convert("L"))


def write_gray(path: Path, arr: np.ndarray, dpi: float | None = None) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "L")
    kw = {"dpi": (dpi, dpi)} if dpi else {}
    im.save(path, **kw)


def dump_json(path: Path, obj) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(obj, indent=2, ensure_ascii=False, default=_np_default), encoding="utf-8")


def _np_default(o):
    if isinstance(o, (np.integer,)):
        return int(o)
    if isinstance(o, (np.floating,)):
        return float(o)
    if isinstance(o, np.ndarray):
        return o.tolist()
    raise TypeError(type(o))
