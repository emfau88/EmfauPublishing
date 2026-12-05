#!/usr/bin/env python3
"""Derive website display images from owner-approved material. No retouching: crop and resize only.

  python3 tools/make_edition_derivatives.py [path/to/interior-print-ready.pdf]

1. Splits the approved side-by-side comparison images (src/assets/edition/compare-*.webp)
   into separate "scan" and "edition" halves so they can be stacked on phones.
2. With the print-ready interior PDF (not in the repository): renders Plate IX (PDF page 94)
   at 300 ppi and crops Fig. 40, the pentacle that is also the cover motif.
"""
import subprocess, sys, tempfile
from pathlib import Path
from PIL import Image
import numpy as np

ED = Path(__file__).resolve().parent.parent / 'src/assets/edition'

def halves(name):
    im = Image.open(ED / f'{name}.webp').convert('RGB')
    a = np.asarray(im).astype(int)
    bg = a[2, 2]
    content = (np.abs(a - bg).sum(axis=2) > 24)
    cols = np.where(content.mean(axis=0) > 0.5)[0]
    rows = np.where(content.mean(axis=1) > 0.5)[0]
    gap = np.where(np.diff(cols) > 4)[0][0]
    boxes = {'scan': (cols[0], rows[0], cols[gap] + 1, rows[-1] + 1), 'edition': (cols[gap + 1], rows[0], cols[-1] + 1, rows[-1] + 1)}
    for k, box in boxes.items():
        out = ED / f'{name}-{k}.webp'
        im.crop(tuple(int(v) for v in box)).save(out, 'WEBP', quality=82, method=6)
        print(out.name, Image.open(out).size)

def fig40(pdf):
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(['pdftoppm', '-f', '94', '-l', '94', '-r', '300', '-gray', '-png', pdf, f'{d}/p'], check=True)
        im = Image.open(next(Path(d).glob('p-*.png'))).convert('L')
    cx, cy, r = 628, 2013, 410
    c = im.crop((cx - r, cy - r, cx + r, cy + r))
    for size in (480,):
        out = ED / f'plate-09-fig-40-{size}.webp'
        c.resize((size, size), Image.LANCZOS).save(out, 'WEBP', quality=80, method=6)
        print(out.name, out.stat().st_size)

def thumbs():
    for f in sorted(ED.glob('*.webp')):
        if f.name.startswith(('compare-', 'thumb-', 'w640-', 'plate-09-fig')):
            continue
        im = Image.open(f).convert('L')
        im.resize((640, round(640 * im.height / im.width)), Image.LANCZOS).save(ED / f'w640-{f.name}', 'WEBP', quality=78, method=6)
        im.resize((168, round(168 * im.height / im.width)), Image.LANCZOS).save(ED / f'thumb-{f.name}', 'WEBP', quality=70, method=6)
        print(f'thumb-{f.name}')

if __name__ == '__main__':
    thumbs()
    for n in ('compare-page-114', 'compare-title-page'):
        halves(n)
    if len(sys.argv) > 1:
        fig40(sys.argv[1])
