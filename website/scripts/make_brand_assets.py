#!/usr/bin/env python3
"""Generate brand SVG assets (signets, wordmarks as outlined paths, favicons).

Reproducible: python3 website/scripts/make_brand_assets.py
Requires: fonttools + brotli (pip install fonttools brotli). Uses only the
OFL fonts bundled in website/src/assets/fonts/.

All marks are original drawings made for this project (see assets-register.md).
"""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT = Path(__file__).resolve().parents[1]
FONTS = ROOT / "src/assets/fonts"
OUT = ROOT / "src/assets/brand"

INK = "#1c1a17"
PAPER = "#f4efe6"
RUBRIC = "#8e2a1e"


def text_path(font_file, text, size, tracking=0.0, x=0.0, baseline=0.0):
    """Return (svg path d, advance width) for text set in font_file."""
    font = TTFont(font_file)
    cmap = font.getBestCmap()
    gs = font.getGlyphSet()
    upm = font["head"].unitsPerEm
    scale = size / upm
    hmtx = font["hmtx"]
    ds = []
    cursor = x
    for ch in text:
        if ch == " ":
            gname = cmap.get(ord(" "))
            cursor += hmtx[gname][0] * scale + tracking * size
            continue
        gname = cmap[ord(ch)]
        pen = SVGPathPen(gs)
        # flip y: font units are y-up
        tpen = TransformPen(pen, (scale, 0, 0, -scale, cursor, baseline))
        gs[gname].draw(tpen)
        ds.append(pen.getCommands())
        cursor += hmtx[gname][0] * scale + tracking * size
    width = cursor - x - tracking * size
    return " ".join(ds), width


# ---------------------------------------------------------------- signets
SIGNETS = {
    # A rush taper rising from an open book: a small, steady light for old books.
    "rushlight": f'''<path d="M32 7c4.3 5.2 5.6 9.4 5.6 12.2a5.6 5.6 0 0 1-11.2 0C26.4 16.4 27.7 12.2 32 7z" fill="{RUBRIC}"/>
<path d="M32 27v18" stroke="{INK}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
<path d="M7 43.5c9.5-3.6 18-3 25 2.5 7-5.5 15.5-6.1 25-2.5v11c-9.5-3.6-18-3-25 2.5-7-5.5-15.5-6.1-25-2.5z" stroke="{INK}" stroke-width="2.6" stroke-linejoin="round" fill="none"/>''',
    # A round-arched niche holding a single lozenge: the vessel that keeps what remains.
    "reliquary": '''<path d="M14 58V27a18 18 0 0 1 36 0v31z" stroke="#2b3a34" stroke-width="2.6" fill="none"/>
<path d="M20 58V28a12 12 0 0 1 24 0v30" stroke="#2b3a34" stroke-width="1.4" fill="none"/>
<path d="M32 32l6 8-6 8-6-8z" fill="#9a7b4f"/>
<path d="M8 58h48" stroke="#2b3a34" stroke-width="2.6" stroke-linecap="round"/>''',
    # An open spread; the right-hand (recto) leaf is set solid.
    "recto": '''<rect x="8" y="12" width="23" height="40" stroke="#111" stroke-width="2.6" fill="none"/>
<rect x="33" y="12" width="23" height="40" fill="#1d3557"/>''',
}

FAVICON = {
    "rushlight": f'''<rect width="64" height="64" rx="10" fill="{PAPER}"/>
<path d="M32 6c5.4 6.4 7 11.6 7 15a7 7 0 0 1-14 0c0-3.4 1.6-8.6 7-15z" fill="{RUBRIC}"/>
<path d="M32 31v14" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>
<path d="M8 46c9-3.4 17-2.8 24 2.4 7-5.2 15-5.8 24-2.4v10c-9-3.4-17-2.8-24 2.4-7-5.2-15-5.8-24-2.4z" fill="{INK}"/>''',
}


def svg(view_w, view_h, body, title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {view_w:.0f} {view_h:.0f}" '
            f'role="img" aria-label="{title}"><title>{title}</title>\n{body}\n</svg>\n')


def wordmark(name, sub, color, sub_color, concept):
    serif = FONTS / "eb-garamond-latin-500-normal.woff2"
    mono = FONTS / "ibm-plex-mono-latin-400-normal.woff2"
    d1, w1 = text_path(serif, name.upper(), 40, tracking=0.12, x=0, baseline=40)
    d2, w2 = text_path(mono, sub.upper(), 11, tracking=0.42, x=0, baseline=62)
    w = max(w1, w2)
    # centre the sub line under the name
    off = (w1 - w2) / 2 if w1 > w2 else 0
    body = (f'<path d="{d1}" fill="{color}"/>\n'
            f'<g transform="translate({off:.2f} 0)"><path d="{d2}" fill="{sub_color}"/></g>')
    return svg(w, 70, body, f"{name} {sub}")


def lockup(name, sub, concept, color, sub_color):
    serif = FONTS / "eb-garamond-latin-500-normal.woff2"
    mono = FONTS / "ibm-plex-mono-latin-400-normal.woff2"
    d1, w1 = text_path(serif, name.upper(), 30, tracking=0.12, x=78, baseline=34)
    d2, w2 = text_path(mono, sub.upper(), 9.5, tracking=0.42, x=79, baseline=52)
    w = 78 + max(w1, w2) + 4
    body = (f'<g transform="translate(0 0) scale(1)">{SIGNETS[concept]}</g>\n'
            f'<path d="{d1}" fill="{color}"/>\n<path d="{d2}" fill="{sub_color}"/>')
    return svg(w, 64, body, f"{name} {sub}")


GOLD = "#a8844c"  # decorative only (fails text contrast on paper); echoes the black-and-gold cover


def emfau_marks():
    """Monogram E inside a double rule, the frame used on the printed cover."""
    serif = FONTS / "eb-garamond-latin-500-normal.woff2"
    d, w = text_path(serif, "E", 36, x=0, baseline=0)
    # glyph cap height ~ 0.65 em; centre in 64 box
    x = 32 - w / 2
    glyph = f'<path transform="translate({x:.2f} 44)" d="{d}" fill="{INK}"/>'
    signet = (f'<rect x="5" y="5" width="54" height="54" fill="none" stroke="{INK}" stroke-width="2.4"/>\n'
              f'<rect x="10" y="10" width="44" height="44" fill="none" stroke="{GOLD}" stroke-width="1.2"/>\n{glyph}')
    d2, w2 = text_path(serif, "E", 56, x=0, baseline=0)
    fav = (f'<rect width="64" height="64" rx="8" fill="{INK}"/>\n'
           f'<path transform="translate({32 - w2 / 2:.2f} 51)" d="{d2}" fill="{GOLD}"/>')
    return signet, fav


SIGNETS["emfau"], FAVICON["emfau"] = emfau_marks()

CONCEPTS = {
    "emfau": ("Emfau", "Editions", INK, RUBRIC),
    "rushlight": ("Rushlight", "Editions", INK, RUBRIC),
    "reliquary": ("Reliquary", "Editions", "#2b3a34", "#7a6040"),
    "recto": ("Recto", "Editions", "#111111", "#1d3557"),
}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for key, (name, sub, c1, c2) in CONCEPTS.items():
        d = OUT / key
        d.mkdir(exist_ok=True)
        (d / "signet.svg").write_text(svg(64, 64, SIGNETS[key], f"{name} {sub} signet"))
        (d / "wordmark.svg").write_text(wordmark(name, sub, c1, c2, key))
        (d / "lockup.svg").write_text(lockup(name, sub, key, c1, c2))
        if key in FAVICON:
            (d / "favicon.svg").write_text(svg(64, 64, FAVICON[key], f"{name} {sub}"))
    print("brand assets written to", OUT)


if __name__ == "__main__":
    main()
