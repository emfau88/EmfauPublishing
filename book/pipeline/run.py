#!/usr/bin/env python3
"""Emfau Restaurierungs-Pipeline – CLI.

Beispiel:
  python run.py --config config/key-of-solomon-1889.toml inventory
  python run.py --config ... analyze
  python run.py --config ... match
  python run.py --config ... restore --pages 1-20
  python run.py --config ... build
  python run.py --config ... preflight
Alle Pfade in der Konfiguration sind relativ zur Konfigurationsdatei oder absolut.
Quellen werden nur gelesen. Ausgaben landen unter [paths].work.
"""
from __future__ import annotations

import argparse
import csv
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import fitz
import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))

from emfau_pipeline import analyze as an  # noqa: E402
from emfau_pipeline import layout as lay  # noqa: E402
from emfau_pipeline import match as mt  # noqa: E402
from emfau_pipeline import restore as rs  # noqa: E402
from emfau_pipeline import visual as vz  # noqa: E402
from emfau_pipeline import frontmatter as fmx  # noqa: E402
from emfau_pipeline.common import dump_json, load_config, read_gray, read_rgb, sha256  # noqa: E402
from emfau_pipeline.extract import pdf_page_image, spectral_resolution_ratio  # noqa: E402
from emfau_pipeline.inventory import write_inventory  # noqa: E402
from emfau_pipeline.preflight import preflight  # noqa: E402


def parse_pages(spec: str | None, n: int) -> list[int]:
    if not spec:
        return list(range(1, n + 1))
    out = []
    for part in spec.split(","):
        if "-" in part:
            a, b = part.split("-")
            out += range(int(a), int(b) + 1)
        else:
            out.append(int(part))
    return [p for p in out if 1 <= p <= n]


class Ctx:
    def __init__(self, cfg_path: Path):
        self.cfg_path = cfg_path.resolve()
        self.cfg = load_config(self.cfg_path)
        P = dict(self.cfg["paths"])
        env = os.environ.get("EMFAU_PROJECT_ROOT")
        root = Path(env) if env else (self.cfg_path.parent / P.pop("root", ".")).resolve()
        P.pop("root", None)
        self.root = root
        self.p = {k: Path(v) if Path(v).is_absolute() else (root / v) for k, v in P.items()}
        self.work = self.p["work"]
        self.work.mkdir(parents=True, exist_ok=True)

    # Original: Bildordner (IIIF-Vollauflösung)
    def orig_files(self) -> list[Path]:
        return sorted(self.p["original_images"].glob("*.jpg"))

    def restored_pdf(self) -> Path | None:
        p = self.p.get("previous_restored_pdf")
        return p if p and p.exists() else None


# ---------------------------------------------------------------- inventory
def cmd_inventory(ctx: Ctx, a):
    src = {k: v for k, v in ctx.p.items() if k not in ("work", "sequence") and v.exists()}
    for extra in sorted((ctx.root / "inputs").glob("*.pdf")) + sorted((ctx.root / "inputs" / "found").glob("*.pdf")):
        src.setdefault(extra.name, extra)
    res = write_inventory(src, ctx.work / "inventory.json")
    for k, v in res.items():
        if "error" in v:
            print(f"{k}: NICHT LESBAR ({v['error']}), {v['bytes']:,} B, sha256 {v['sha256'][:16]}…")
        elif "page_count" in v:
            print(f"{k}: {v['page_count']} Seiten, {v['bytes']:,} B, sha256 {v['sha256'][:16]}…, "
                  f"Größen {v['distinct_page_sizes_in']}, eff. DPI min/med/max "
                  f"{v.get('eff_dpi_min')}/{v.get('eff_dpi_median')}/{v.get('eff_dpi_max')}")
        else:
            print(f"{k}: {v['count']} Bilder, {v['total_bytes']:,} B")


# ---------------------------------------------------------------- analyze
def _analyze_one(path: str):
    rgb = read_rgb(Path(path))
    gray = np.asarray(Image.fromarray(rgb).convert("L"))
    r = an.analyze_page(gray, rgb)
    r["spectral_hi_ratio"] = round(spectral_resolution_ratio(gray), 5)
    return r


def _analyze_pdf_page(args):
    pdf, pno = args
    doc = fitz.open(pdf)
    gray, info = pdf_page_image(doc, pno)
    r = an.analyze_page(gray)
    r["extract"] = info
    r["spectral_hi_ratio"] = round(spectral_resolution_ratio(gray), 5)
    return r


def cmd_analyze(ctx: Ctx, a):
    files = ctx.orig_files()
    with ProcessPoolExecutor(a.jobs) as ex:
        orig = list(ex.map(_analyze_one, map(str, files)))
    for i, (f, r) in enumerate(zip(files, orig)):
        r["canvas"] = i + 1
        r["file"] = f.name
    dump_json(ctx.work / "analysis_original.json", orig)
    rp = ctx.restored_pdf()
    if rp:
        n = fitz.open(rp).page_count
        with ProcessPoolExecutor(a.jobs) as ex:
            rest = list(ex.map(_analyze_pdf_page, [(str(rp), i) for i in range(n)]))
        for i, r in enumerate(rest):
            r["pdf_page"] = i + 1
        dump_json(ctx.work / "analysis_restored.json", rest)
    print("Analyse fertig:", len(orig), "Originalseiten", "+ restaurierte PDF" if rp else "")


# ---------------------------------------------------------------- contact sheets
def cmd_contact(ctx: Ctx, a):
    labels = _canvas_labels(ctx)
    orig = json.loads((ctx.work / "analysis_original.json").read_text())
    items = []
    for r, f in zip(orig, ctx.orig_files()):
        im = Image.open(f)
        im.draft("RGB", (300, 400))
        items.append((f"C{r['canvas']:03d} p.{labels.get(r['canvas'], '?')} {r['class'][:9]}", im.copy()))
    for k in range(0, len(items), 48):
        vz.contact_sheet(items[k:k + 48], ctx.work / "contact" / f"original_{k // 48 + 1:02d}.jpg",
                         title=f"Original Wellcome b24884431, Canvas {k + 1}-{min(k + 48, len(items))}")
    rp = ctx.restored_pdf()
    if rp:
        doc = fitz.open(rp)
        items = []
        rest = json.loads((ctx.work / "analysis_restored.json").read_text())
        for i, p in enumerate(doc):
            pix = p.get_pixmap(dpi=40, colorspace=fitz.csGRAY)
            items.append((f"R{i + 1:03d} {rest[i]['class'][:9]}", Image.frombytes("L", (pix.width, pix.height), pix.samples)))
        for k in range(0, len(items), 48):
            vz.contact_sheet(items[k:k + 48], ctx.work / "contact" / f"restored_prev_{k // 48 + 1:02d}.jpg",
                             title=f"Bisherige Fassung, PDF-Seiten {k + 1}-{min(k + 48, len(items))}")
    print("Kontaktbögen in", ctx.work / "contact")


def _canvas_labels(ctx: Ctx) -> dict[int, str]:
    mf = ctx.p["original_images"] / "manifest.json"
    if not mf.exists():
        return {}
    m = json.loads(mf.read_text())
    return {i + 1: c.get("label", "") for i, c in enumerate(m["sequences"][0]["canvases"])}


# ---------------------------------------------------------------- match
def _feat_img(path: str):
    return mt.page_feature(read_gray(Path(path)))


def _feat_pdf(args):
    pdf, pno = args
    g, _ = pdf_page_image(fitz.open(pdf), pno)
    return mt.page_feature(g)


def cmd_match(ctx: Ctx, a):
    rp = ctx.restored_pdf()
    if not rp:
        sys.exit("Keine bisherige restaurierte PDF konfiguriert/vorhanden.")
    files = ctx.orig_files()
    n = fitz.open(rp).page_count
    with ProcessPoolExecutor(a.jobs) as ex:
        fs = list(ex.map(_feat_img, map(str, files)))
        fd = list(ex.map(_feat_pdf, [(str(rp), i) for i in range(n)]))
    pairs, S = mt.align(fs, fd)
    np.save(ctx.work / "similarity.npy", S)
    labels = _canvas_labels(ctx)
    orig = json.loads((ctx.work / "analysis_original.json").read_text())
    rows = []
    for i, j, sc in pairs:
        row = {"source_pdf_page": i + 1 if i is not None else "",
               "printed_page_label": labels.get(i + 1, "") if i is not None else "",
               "source_class_auto": orig[i]["class"] if i is not None else "",
               "restored_pdf_page": j + 1 if j is not None else "",
               "score": round(sc, 3) if sc is not None else "",
               "confidence": mt.confidence(sc, i is not None and j is not None and fs[i]["blank"] and fd[j]["blank"]),
               "best_global_restored": "", "best_global_score": ""}
        if i is not None:
            jb = int(np.argmax(S[i]))
            row["best_global_restored"] = jb + 1
            row["best_global_score"] = round(float(S[i, jb]), 3)
        rows.append(row)
    out = ctx.work / "page-mapping-auto.csv"
    with open(out, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    # Vergleichsbilder je Paar
    doc = fitz.open(rp)
    for r in rows:
        if r["source_pdf_page"] == "" or r["restored_pdf_page"] == "":
            continue
        L = Image.open(files[r["source_pdf_page"] - 1])
        L.draft("RGB", (900, 1300))
        pix = doc[r["restored_pdf_page"] - 1].get_pixmap(dpi=110, colorspace=fitz.csGRAY)
        R = Image.frombytes("L", (pix.width, pix.height), pix.samples)
        vz.side_by_side(L, R, ctx.work / "pairs" / f"C{r['source_pdf_page']:03d}_R{r['restored_pdf_page']:03d}.jpg",
                        labels=(f"Original Canvas {r['source_pdf_page']} (p. {r['printed_page_label']})",
                                f"Bisherige Fassung PDF-S. {r['restored_pdf_page']}  score {r['score']}"), height=1000)
    print("Mapping:", out)


# ---------------------------------------------------------------- verify
def _verify_one(args):
    img, pdf, rp = args
    g = read_gray(Path(img))
    o, _ = pdf_page_image(fitz.open(pdf), rp - 1)
    return mt.verify_pair(g, o)


def cmd_verify(ctx: Ctx, a):
    """Geometrische Verifikation jeder automatisch gefundenen Zuordnung."""
    rp = ctx.restored_pdf()
    files = ctx.orig_files()
    rows = list(csv.DictReader(open(ctx.work / "page-mapping-auto.csv", encoding="utf-8")))
    jobs, idx = [], []
    for k, r in enumerate(rows):
        if r["source_pdf_page"] and r["restored_pdf_page"] and r["source_class_auto"] != "blank":
            jobs.append((str(files[int(r["source_pdf_page"]) - 1]), str(rp), int(r["restored_pdf_page"])))
            idx.append(k)
    with ProcessPoolExecutor(a.jobs) as ex:
        res = list(ex.map(_verify_one, jobs))
    for k, v in zip(idx, res):
        rows[k].update({f"v_{kk}": vv for kk, vv in v.items()})
    keys = list(rows[0].keys()) + [f"v_{k}" for k in ("ncc", "scale", "ink_lost", "ink_missing", "inliers")]
    keys = list(dict.fromkeys(keys))
    with open(ctx.work / "page-mapping-verified.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=keys, restval="")
        w.writeheader()
        w.writerows(rows)
    print("verifiziert:", len(res), "Paare")


# ---------------------------------------------------------------- restore
def _restore_one(args):
    path, params, out_png, out_json = args
    rgb = read_rgb(Path(path))
    gray = np.asarray(Image.fromarray(rgb).convert("L"))
    img, rec = rs.restore_page(gray, rgb, params)
    Image.fromarray(img, "L").save(out_png, optimize=False, compress_level=3)
    a = an.analyze_page(img)
    rec["analysis_after"] = a
    rec["source_file"] = Path(path).name
    rec["source_sha256"] = sha256(Path(path))
    rec.pop("params", None)
    dump_json(Path(out_json), {"params": {**rs.DEFAULTS, **params}, **rec})
    return rec


def page_params(cfg: dict, canvas: int) -> dict:
    p = dict(cfg.get("restore", {}).get("defaults", {}))
    for ov in cfg.get("restore", {}).get("overrides", []):
        if canvas in parse_pages(str(ov["canvases"]), 10000):
            p.update({k: v for k, v in ov.items() if k not in ("canvases", "reason")})
    return p


def cmd_restore(ctx: Ctx, a):
    files = ctx.orig_files()
    sel = parse_pages(a.pages, len(files))
    od = ctx.work / "restored"
    od.mkdir(parents=True, exist_ok=True)
    jobs = [(str(files[c - 1]), page_params(ctx.cfg, c), str(od / f"C{c:03d}.png"), str(od / f"C{c:03d}.json"))
            for c in sel]
    with ProcessPoolExecutor(a.jobs) as ex:
        for c, rec in zip(sel, ex.map(_restore_one, jobs)):
            print(f"C{c:03d} deskew {rec['deskew_deg']:+.2f}° wp {rec['white_point_norm']} bp {rec['black_point_norm']}"
                  f" class {rec['analysis_after']['class']}"
                  + (f" despeckle {len(rec.get('despeckle_removed', []))}" if 'despeckle_removed' in rec else ""))


# ---------------------------------------------------------------- build
def load_sequence(ctx: Ctx) -> list[dict]:
    """Ausgabereihenfolge aus book/sequence.csv: out_role, canvas, disposition, note."""
    seq_path = ctx.p["sequence"]
    with open(seq_path, encoding="utf-8") as f:
        return [r for r in csv.DictReader(f) if not r["disposition"].startswith("#")]


def cmd_build(ctx: Ctx, a):
    geo = lay.geometry_from_config(ctx.cfg)
    seq = load_sequence(ctx)
    od = ctx.work / "restored"
    pages = []
    for r in seq:
        c = int(r["canvas"]) if r["canvas"] else None
        if r["disposition"] in ("omit",):
            continue
        entry = {"seq": r, "canvas": c, "class": "blank", "bbox": None}
        if c and r["disposition"] in ("keep", "keep_plate"):
            rec = json.loads((od / f"C{c:03d}.json").read_text())
            aa = rec["analysis_after"]
            bbox = aa["content_bbox_in_paper"]
            if bbox and c in ctx.cfg["print"].get("full_bbox_canvases", []):
                # Vorspann: auch schwache Bleistift-/Tintenspuren (Signatur, Signaturnummer) vollständig mitnehmen
                fb = lay.strict_ink_bbox(np.asarray(Image.open(od / f"C{c:03d}.png")), bbox, 200, 12, 0)
                bbox = (min(bbox[0], fb[0]), min(bbox[1], fb[1]), max(bbox[2], fb[2]), max(bbox[3], fb[3]))
            elif bbox and r["disposition"] == "keep_plate" and ctx.cfg["print"].get("plate_bbox", "analysis") == "trim_edge_lines":
                # Tafeln: auch schwache Linien zählen (Stufe 200), nur dünne Scankantenlinien am Rand fallen heraus
                bbox = lay.strict_ink_bbox(np.asarray(Image.open(od / f"C{c:03d}.png")), bbox, 200, 12, 0,
                                           drop_border_touching=False)
            elif bbox and r["disposition"] == "keep" and ctx.cfg["print"].get("text_bbox", "analysis") == "strict":
                bbox = lay.strict_ink_bbox(np.asarray(Image.open(od / f"C{c:03d}.png")), bbox,
                                           ctx.cfg["print"].get("strict_ink_level", 128),
                                           ctx.cfg["print"].get("strict_min_px", 12))
            ins = page_params(ctx.cfg, c).get("crop_inset_px")
            if bbox and ins:  # dokumentierte Randstreifen (nur Papierkanten-Linien) aus dem Zuschnitt nehmen
                iw, ih = aa["img_px"]
                bbox = (max(bbox[0], ins[0]), max(bbox[1], ins[1]), min(bbox[2], iw - ins[2]), min(bbox[3], ih - ins[3]))
                cut = lay.components_cut_by(np.asarray(Image.open(od / f"C{c:03d}.png")), bbox)
                if cut:
                    raise SystemExit(f"C{c:03d}: crop_inset_px schneidet Druck an: {cut[:3]}")
            entry.update({"class": aa["class"], "bbox": bbox,
                          "paper_h": aa["img_px"][1], "img": od / f"C{c:03d}.png",
                          "center_vertical": r["disposition"] == "keep_plate"})
            if entry["bbox"] is None:
                entry["class"] = "blank"
        pages.append(entry)
    plan = lay.plan_scale([p for p in pages if p["bbox"] and not p.get("center_vertical")], geo,
                          ctx.cfg["print"].get("scale_percentile", 95.0),
                          ctx.cfg["print"].get("crop_pad_mm", 2.0) / 25.4)
    doc = fitz.open()
    log = []
    pad_mm = ctx.cfg["print"].get("crop_pad_mm", 2.0)
    for k, p in enumerate(pages):
        recto = (k % 2 == 0)
        page = lay.new_page(doc, geo)
        rec = {"out_page": k + 1, "recto": recto, "canvas": p["canvas"], "disposition": p["seq"]["disposition"],
               "class": p["class"]}
        disp = p["seq"]["disposition"]
        if disp == "new_title":
            fmx.title_page(page, geo, ctx.cfg["frontmatter"], recto)
        elif disp == "new_edition_note":
            fmx.edition_note_page(page, geo, ctx.cfg["frontmatter"], recto)
        if p["bbox"]:
            img = np.asarray(Image.open(p["img"]))
            x0, y0, x1, y1 = p["bbox"]
            pad = int(pad_mm / 25.4 * img.shape[0] / plan["K_in"])
            X0, Y0 = max(0, x0 - pad), max(0, y0 - pad)
            X1, Y1 = min(img.shape[1], x1 + pad), min(img.shape[0], y1 + pad)
            crop = img[Y0:Y1, X0:X1]
            outside = img.copy()
            outside[Y0:Y1, X0:X1] = 255
            rec["ink_outside_crop_px"] = int((outside < 128).sum())
            rec["faint_outside_crop_px"] = int((outside < 200).sum())
            pl = lay.place({"bbox": (X0, Y0, X1, Y1), "paper_h": p["paper_h"], "class": p["class"],
                            "center_vertical": p["center_vertical"]}, plan, geo, recto)
            lay.add_image(page, pl["rect_in"], lay.encode(crop, ctx.cfg["print"].get("encoding", "jpeg"),
                                                          ctx.cfg["print"].get("jpeg_quality", 92)))
            rec.update({k2: (round(v, 4) if isinstance(v, float) else v) for k2, v in pl.items()})
        log.append(rec)
    out = ctx.work / ctx.cfg["print"].get("output_name", "interior-candidate.pdf")
    doc.set_metadata({"title": ctx.cfg["book"]["bibliographic_title"], "creator": "emfau_pipeline",
                      "producer": f"PyMuPDF {fitz.VersionBind}", "subject": f"Interior, revision {ctx.cfg['print'].get('revision', 'unversioned')}"})
    doc.save(out, garbage=4, deflate=True)
    dump_json(ctx.work / "build-log.json", {"plan": plan, "geometry": geo.__dict__, "pages": log})
    print(f"{out}: {len(pages)} Seiten, K={plan['K_in']:.3f} in, eff. DPI min "
          f"{min(r.get('eff_dpi', 9e9) for r in log):.0f}")


def cmd_preflight(ctx: Ctx, a):
    pdf = Path(a.pdf) if a.pdf else ctx.work / ctx.cfg["print"].get("output_name", "interior-candidate.pdf")
    spec = {**ctx.cfg["print"], "page_count_constraints": ctx.cfg["print"].get("page_count_constraints")}
    res = preflight(pdf, spec, ctx.cfg["print"].get("min_dpi", 300))
    dump_json(ctx.work / "preflight.json", res)
    for c in res["checks"]:
        print(f"[{c['result']}] {c['check']}  {c['detail']}")
    print("Gesamt:", res["result"], "| Leerseiten:", res["blank_pages"])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", required=True, type=Path)
    ap.add_argument("--jobs", type=int, default=4)
    sub = ap.add_subparsers(dest="cmd", required=True)
    for name in ("inventory", "analyze", "contact", "match", "verify", "build"):
        sub.add_parser(name)
    r = sub.add_parser("restore")
    r.add_argument("--pages")
    pf = sub.add_parser("preflight")
    pf.add_argument("--pdf")
    a = ap.parse_args()
    ctx = Ctx(a.config)
    globals()[f"cmd_{a.cmd}"](ctx, a)


if __name__ == "__main__":
    main()
