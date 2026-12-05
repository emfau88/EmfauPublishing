"""Synthetische Tests: prüfen, dass die Restaurierung keine Substanz zerstört.

Ausführen: python -m pytest -q tests  (aus book/pipeline)
"""
import sys
from pathlib import Path

import cv2
import numpy as np
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from emfau_pipeline import analyze as an  # noqa: E402
from emfau_pipeline import restore as rs  # noqa: E402
from emfau_pipeline import match as mt  # noqa: E402
from emfau_pipeline import layout as lay  # noqa: E402


def synth_page(seed=0, angle=0.0, stamp=False, blank=False, hairlines=True):
    rng = np.random.default_rng(seed)
    H, W = 3200, 2300
    clean = np.full((H, W), 255, np.uint8)
    if not blank:
        y = 400
        while y < 2700:
            cv2.putText(clean, "The Key of Solomon  ABCDEFG  i.j; " + str(rng.integers(1e6)), (300, y),
                        cv2.FONT_HERSHEY_TRIPLEX, 1.6, 0, 2, cv2.LINE_AA)
            y += 70
        if hairlines:
            cv2.circle(clean, (1150, 2950), 180, 0, 1, cv2.LINE_AA)  # feine Linie (Pentakel-Rahmen)
            for k in range(12):  # Punkte nahe Linie (wie Vokalpunkte/Sigillenpunkte)
                a = k * np.pi / 6
                cv2.circle(clean, (int(1150 + 150 * np.cos(a)), int(2950 + 150 * np.sin(a))), 3, 0, -1)
    # Alterung: Vergilbung mit Verlauf + Bundschatten + Rauschen
    yy, xx = np.mgrid[0:H, 0:W]
    paper = 215 + 20 * (xx / W) - 45 * np.exp(-xx / 120.0)
    img = clean.astype(np.float32) / 255 * paper
    img += rng.normal(0, 4, img.shape)
    # Staub weit weg vom Text
    specks = [(150 + 37 * k, 3120) for k in range(10)]
    for (x, y2) in specks:
        img[y2:y2 + 3, x:x + 3] = 60
    rgb = np.dstack([img, img * 0.97, img * 0.88])
    if stamp:
        cv2.circle(rgb, (1900, 300), 90, (120, 40, 160), 6)  # violetter Bibliotheksstempel
    if angle:
        M = cv2.getRotationMatrix2D((W / 2, H / 2), angle, 1)
        rgb = cv2.warpAffine(rgb, M, (W, H), borderValue=(220, 215, 200))
        clean = cv2.warpAffine(clean, M, (W, H), borderValue=255)
    rgb = np.clip(rgb, 0, 255).astype(np.uint8)
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    return gray, rgb, clean, specks


def test_deskew_measures_angle():
    g, _, _, _ = synth_page(angle=0.8)
    a = rs.measure_skew(g, 2.0, 0.05)
    assert abs(a - (-0.8)) <= 0.1 or abs(a - 0.8) <= 0.1


def test_restore_preserves_ink_and_whitens_paper():
    g, rgb, clean, _ = synth_page()
    out, rec = rs.restore_page(g, rgb, {"deskew": False})
    ink = clean < 100
    # (1) Druck bleibt: >= 98 % der Tintenpixel des Originals sind im Ergebnis dunkel
    assert (out[ink] < 128).mean() > 0.98
    # (2) Papier wird gleichmäßig hell, auch im Bundschatten
    paper = clean == 255
    assert np.median(out[paper]) >= 250
    assert np.percentile(out[paper][:, None].ravel(), 5) > 200
    # (3) Keine Binarisierung: Graustufen an Kanten bleiben erhalten
    mid = ((out > 40) & (out < 215)).mean()
    assert mid > 0.002


def test_despeckle_only_removes_isolated_and_logs():
    g, rgb, clean, specks = synth_page()
    out, rec = rs.restore_page(g, rgb, {"deskew": False, "despeckle": True})
    removed = rec["despeckle_removed"]
    assert len(removed) >= 8
    # Punkte am Kreis (nahe feiner Linie) bleiben erhalten
    for k in range(12):
        a = k * np.pi / 6
        x, y = int(1150 + 150 * np.cos(a)), int(2950 + 150 * np.sin(a))
        assert out[y - 1:y + 2, x - 1:x + 2].min() < 128, "Punkt neben Linie wurde entfernt"
    # feine Kreislinie bleibt
    ring = np.zeros_like(clean)
    cv2.circle(ring, (1150, 2950), 180, 255, 1)
    assert (out[ring > 0] < 200).mean() > 0.9


def test_stamp_removed_without_touching_text():
    g, rgb, clean, _ = synth_page(stamp=True)
    out, rec = rs.restore_page(g, rgb, {"deskew": False, "remove_stamps": True})
    assert rec["stamp_pixels_removed"] > 500
    ys, xs = np.ogrid[:out.shape[0], :out.shape[1]]
    ring = np.abs(np.sqrt((xs - 1900) ** 2 + (ys - 300) ** 2) - 90) < 2
    assert np.median(out[ring]) > 240
    ink = clean < 100
    assert (out[ink] < 128).mean() > 0.98


def test_blank_classification():
    g, rgb, _, _ = synth_page(blank=True)
    r = an.analyze_page(g, rgb)
    assert r["class"].startswith("blank")
    g2, rgb2, _, _ = synth_page()
    assert an.analyze_page(g2, rgb2)["class"] == "content"


def test_alignment_detects_missing_page():
    feats = [mt.page_feature(synth_page(seed=s)[0]) for s in range(5)]
    dst = [feats[0], feats[1], feats[3], feats[4]]  # Seite 3 fehlt
    pairs, _ = mt.align(feats, dst)
    missing = [i for i, j, _ in pairs if j is None]
    assert missing == [2]


def test_layout_gutter_alternates():
    geo = lay.Geometry(7, 10, 0.125, 0.6, 0.7, 1.0, 0.6)
    plan = {"K_in": 9.5, "top_ratio_ref": 0.1}
    page = {"bbox": (200, 320, 2100, 3000), "paper_h": 3200, "class": "content"}
    r = lay.place(page, plan, geo, recto=True)["rect_in"]
    v = lay.place(page, plan, geo, recto=False)["rect_in"]
    assert r[0] >= 0.125 + 1.0 - 1e-6 and v[2] <= 0.125 + 7 - 1.0 + 1e-6
    assert r[2] <= 0.125 + 7 - 0.6 + 1e-6 and v[0] >= 0.125 + 0.6 - 1e-6


def _pdf_with_font(tmp_path, embed: bool):
    import fitz
    doc = fitz.open()
    p = doc.new_page(width=7.25 * 72, height=10.25 * 72)
    if embed:
        p.insert_font(fontname="dv", fontfile="/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf")
        p.insert_text((100, 100), "Embedded", fontname="dv")
    else:
        p.insert_text((100, 100), "Base14", fontname="helv")  # Standard-14, nicht eingebettet
    doc.new_page(width=7.25 * 72, height=10.25 * 72)
    out = tmp_path / ("e.pdf" if embed else "n.pdf")
    doc.save(out)
    return out


@pytest.mark.parametrize("embed", [True, False])
def test_preflight_font_embedding(tmp_path, embed):
    from emfau_pipeline.preflight import preflight
    if embed and not Path("/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf").exists():
        pytest.skip("DejaVu fehlt")
    res = preflight(_pdf_with_font(tmp_path, embed), {"trim_w_in": 7, "trim_h_in": 10, "bleed_in": 0.125})
    chk = [c for c in res["checks"] if c["check"].startswith("alle Schriften")][0]
    assert chk["result"] == ("PASS" if embed else "FAIL")


def test_strict_bbox_ignores_edge_lines_and_specks_keeps_signature_mark():
    import numpy as np
    from emfau_pipeline.layout import strict_ink_bbox
    img = np.full((3000, 2000), 255, np.uint8)
    img[300:2600, 300:1700] = 255
    for y in range(300, 2600, 60):          # Textzeilen
        img[y:y + 25, 300:1700] = 0
    img[100:2900, 10:15] = 0                 # Scankantenlinie nahe am Rand
    img[1500:1504, 1850:1854] = 0            # isolierter Krümel seitlich
    img[2680:2710, 1500:1520] = 0            # Bogensignatur unter dem Text
    x0, y0, x1, y1 = strict_ink_bbox(img, None)
    assert (x0, x1) == (300, 1700)
    assert y1 == 2710


def test_edge_shadow_flatten_keeps_lines_and_whitens_shadow():
    import numpy as np
    from emfau_pipeline.restore import flatten_edge_shadow
    img = np.full((1000, 800), 255, np.uint8)
    img[:, 760:800] = 190                      # Bundschatten am rechten Rand
    img[200:800, 770:773] = 20                 # dunkle senkrechte Linie im Schatten (kurz genug fürs Median)
    img[100:900, 790:792] = 120                # lange dunkle Kantenlinie: Hintergrund < 168 -> unverändert?
    out, log = flatten_edge_shadow(img, 0.06, 150)
    assert out[50, 765] >= 250                 # Schatten weg
    assert out[500, 771] < 60                  # Strich bleibt dunkel


def test_components_cut_by_detects_cut_print():
    import numpy as np
    from emfau_pipeline.layout import components_cut_by
    img = np.full((500, 500), 255, np.uint8)
    img[200:260, 380:440] = 0                  # Druck
    assert components_cut_by(img, (0, 0, 400, 500))            # angeschnitten
    assert not components_cut_by(img, (0, 0, 460, 500))        # vollständig drin
