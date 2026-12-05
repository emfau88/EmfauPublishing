# Preflight-Bericht Innenteil

Datei: `local-artifacts/book/interior-print-ready.pdf`, 160 Seiten, 105 798 436 Bytes
SHA-256: `bdaa496fb84aae5bbf76cb44e30dbebe57fef2adb427511c8e9e18c9b9b0d43c`
Spezifikation: `commerce/print-spec.json` r1 (Lulu 0700X1000.BW.STD.CW.060UC444.MXX)
Werkzeug: `python run.py preflight` (Ergebnis maschinenlesbar in `local-artifacts/book/preflight.json`)

| Prüfung | Ergebnis | Detail |
|---|---|---|
| Einheitliche Seitengröße inkl. Beschnitt, keine Rotation | PASS | 7,250 × 10,250 in, TrimBox 7 × 10 in, BleedBox gesetzt |
| Keine RGB/CMYK-Bilder im SW-Innenteil | PASS | alle Bilder DeviceGray |
| Keine Transparenz (SMask) | PASS | – |
| Effektive Bildauflösung ≥ 300 dpi | PASS | Text 338–402, Tafeln 423–465 dpi (native Scanpixel, keine Hochskalierung) |
| Alle Schriften eingebettet | PASS | 2 Fonts (EB Garamond), Fontprogramm tatsächlich extrahiert |
| Seitenzahl 24–800, gerade | PASS | 160 |
| Sicherheitsrand / Bundsteg | PASS (per Konstruktion) | Inhalt innerhalb innen 1,0 / außen 0,6 / oben 0,6 / unten 0,7 in; Seite 1 rechts |

Leerseiten (beabsichtigt): 5, 8, 71, 76, 77, 82, 83, 87, 92, 93, 98, 99, 104, 122, 123, 154. Das sind Titelrückseite (Etikett entfernt), Rückseite Limitierungsvermerk und die 14 historischen Tafelrückseiten. Siehe page-mapping.csv.

## Was dieser Preflight NICHT beweist
- **Lulu-Upload-Validator nicht gelaufen.** Erst der Upload ins Lulu-Projekt ist verbindlich (Agent 02/Eigentümer).
- Druckverhalten der Graustufen (Kantenglättung, helle Tafellinien) auf 60# Creme: nur Probedruck (I-011).
- Cover: nicht vorhanden (I-013).
