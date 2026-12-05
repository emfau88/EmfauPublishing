"""Neu gesetzte Seiten (Titelei, Editionshinweis) mit eingebetteter Schrift.

Texte kommen aus der Konfiguration ([frontmatter]), nicht aus dem Code,
damit Verlagsname und Editionshinweis ohne Codeänderung angepasst werden.
Schrift: EB Garamond (SIL Open Font License, fonts/OFL.txt).
"""
from __future__ import annotations

from pathlib import Path

import fitz

from .layout import Geometry, PT

FONT_DIR = Path(__file__).resolve().parents[1] / "fonts"


def _fonts(page: fitz.Page):
    page.insert_font(fontname="ebg", fontfile=str(FONT_DIR / "EBGaramond[wght].ttf"))
    page.insert_font(fontname="ebgi", fontfile=str(FONT_DIR / "EBGaramond-Italic[wght].ttf"))


def _box(page, geo: Geometry, recto: bool, y0_in: float, y1_in: float) -> fitz.Rect:
    x0 = geo.live_x0(recto)
    return fitz.Rect(x0 * PT, (geo.bleed + y0_in) * PT, (x0 + geo.live_w) * PT, (geo.bleed + y1_in) * PT)


def _text(page, rect, text, size, font="ebg", align=fitz.TEXT_ALIGN_CENTER, lh=1.25):
    rc = page.insert_textbox(rect, text, fontname=font, fontsize=size, align=align, lineheight=lh, color=(0, 0, 0))
    if rc < 0:
        raise ValueError(f"Text passt nicht in Rahmen ({rc:.1f} pt zu wenig): {text[:40]}…")
    return rc


def title_page(page: fitz.Page, geo: Geometry, fm: dict, recto: bool = True) -> None:
    _fonts(page)
    _text(page, _box(page, geo, recto, 1.6, 2.6), fm["title"], 22)
    _text(page, _box(page, geo, recto, 2.65, 3.1), fm["subtitle"], 13, "ebgi")
    _text(page, _box(page, geo, recto, 3.5, 4.6), fm["responsibility"], 11.5)
    y = (geo.bleed + 4.85) * PT
    cx = (geo.live_x0(recto) + geo.live_w / 2) * PT
    page.draw_line((cx - 36, y), (cx + 36, y), color=(0, 0, 0), width=0.5)
    _text(page, _box(page, geo, recto, 5.1, 6.0), fm["edition_statement"], 11.5, "ebgi")
    _text(page, _box(page, geo, recto, 8.2, 8.9), fm["imprint"], 10.5)


def edition_note_page(page: fitz.Page, geo: Geometry, fm: dict, recto: bool = False) -> None:
    _fonts(page)
    _text(page, _box(page, geo, recto, 0.7, 1.1), fm["note_heading"], 12)
    _text(page, _box(page, geo, recto, 1.25, 8.6), fm["note_body"], 9.2, align=fitz.TEXT_ALIGN_JUSTIFY, lh=1.32)
