# HANDOFF — Agent 03 (Restaurierung & Druckproduktion)

**Status: PARTIAL.** Innenteil r2.2 (= bestätigte Basis r2 + Limitierungsklarstellung r2.1 + Review-Korrekturen der Tafelränder r2.2), SHA-256 `bdaa496fb84aae5bbf76cb44e30dbebe57fef2adb427511c8e9e18c9b9b0d43c`, lokaler Preflight PASS. Keine Produktionsfreigabe: Cover, Lulu-Validator und Probedruck fehlen.

## Eingaben
Wellcome-IIIF-Vollauflösung b24884431 (166 Canvases) als Master; alte Druckfassung (109,5 MB) nur zum Audit; Lulu-Spezifikation `commerce/print-spec.json` r1.

## Tatsächlich erledigt
- Forensischer Audit alt ↔ Original: alle 142 alten Inhaltsseiten per Bildregistrierung bestätigt (Median-NCC 0,947); vollständige Seitenzuordnung mit 175 Zeilen.
- Alte Verdachtsseiten geklärt: 71, 76, 77, 82, 83, 87, 92, 93, 98, 99, 104, 122, 123, 154 sind die 14 historischen Tafelrückseiten, alt zu dunklen Flecken verdorben (P0). 152 = Bibliotheksstempel.
- Neue Restaurierung aus den Vollauflösungs-Scans, reproduzierbar per Config und sequence.csv.
- Innenteil 160 Seiten, 7,25 × 10,25 in mit Beschnitt, Text 338–402 dpi, Tafeln 423–465 dpi nativ, Preflight PASS (r2).
- Vorschau-PDF (21 S.), Vorher/Nachher, Kontaktbögen, product-facts.json für Agent 01/02.

## Dateien
In git (`book/`): restoration-audit.md, changes.md, page-mapping.csv, sequence.csv, issues.csv, input-inventory.md, source-register.md, preflight-report.md, physical-proof-checklist.md, product-facts.json, pipeline/ (Code, Config, Tests, README, Fonts mit OFL).
Nicht in git (`local-artifacts/book/`, auch in Projektdateien `emfau/book/`): interior-print-ready.pdf, preview.pdf, preview/*.webp, compare/*.jpg, contact/*.jpg, build-log.json, preflight.json.

## Unbequeme Wahrheiten
- Die alte „druckfertige“ Fassung war nicht druckfähig: kein Beschnitt, 14 Flecken-Seiten, Stempel, 270 statt möglicher ~340 dpi, Tafeln im Lulu-Sicherheitsrand.
- r1 (erster Push) hatte den Text ca. 9 % zu klein gesetzt; erst der Vergleich mit einem zweiten, unabhängig auf deinem Rechner entstandenen Build hat das gezeigt (I-014). r2 behebt das: gleiche Reproduktionsgröße wie die alte Fassung, Bund trotzdem 1,0 in.
- Auf deinem Rechner liegt unter `local-artifacts/book/` und `book/` ein zweiter, unabhängiger Agent-03-Stand (Innenteil sha 2ee798f6…, Cover-Vorderseiten-Entwurf, eigene Doku). Ich habe ihn nicht überschrieben. Unterschiede: dort Bund nur 0,82 in, Limitierungsblatt weggelassen, Signatur wegretuschiert, Sichtprüfung erst ~16 Seiten. Brauchbar daraus: der Cover-Entwurf (echtes Pentakel aus Tafel II, nur umgefärbt). Eigentümer hat am 05.12. diesen Stand (git) als verbindlich gewählt; der Gerät-Stand dient nur noch als Referenz für den Cover-Entwurf.
- Tafeln I, X, XIV und XV berühren die Scankante. Ob am Exemplar etwas fehlt, ist mit einem Digitalisat nicht entscheidbar (I-008).
- Ohne physischen Probedruck ist keine Aussage über Graustufen auf Creme-Papier belastbar.

## Tests / Prüfungen
Nachweis Vollständigkeit/Reihenfolge/DPI/Beschnitt/Bund/Lulu: `print-verification-report.md` (`tools/verify_interior.py`).
`pytest`: 12/12 grün. `run.py preflight`: alle 8 Prüfungen PASS. Font-Check extrahiert das Fontprogramm tatsächlich.

## Offene Risiken
1. Druckfähiges Cover fehlt (I-013; nur Vorderseiten-Entwurf auf deinem Rechner), blockiert den Lulu-Upload.
2. Lulu-Validator kann beim Upload noch etwas bemängeln.
3. Tafelkanten (I-008).

## Entschieden (05.12.)
- Restaurierungsqualität r2.2 vorläufig freigegeben; keine weiteren kosmetischen Schleifen. Nächste Schritte: Lulu, Cover, Probedruck.
- Innenteil r2 (git) verbindlich; Signatur und Limitierungsblatt bleiben, Editionshinweis S. 2 stellt klar, dass die Limitierung nur 1889 betrifft (I-009).
- product-facts.json ist die einzige Datenquelle für Buch, Commerce und Website.

## Entscheidungen für dich
- I-010: Tafeln auf 78–83 % des Textmaßstabs akzeptieren oder schmalere Ränder nur auf Tafelseiten? (Empfehlung: nach Probedruck entscheiden.)
- I-008: Zweites Digitalisat suchen lassen? (Empfehlung: ja, kurz, nur für 4 Tafeln.)
- Standard- oder Premium-SW-Druck (Agent 02 kalkuliert).
- Probedruck bestellen (kostenpflichtig, nur mit deiner Freigabe).

## Übergabe an andere Agenten
- Agent 02: Seitenzahl 160 (gerade), Spezifikation unverändert. Bitte neu kalkulieren, Lulu-Projekt anlegen, Innenteil hochladen, Cover-Template für 160 Seiten exportieren.
- Agent 01: product-facts.json r2; Vorschaubilder nicht öffentlich freigegeben (`preview_assets_approved_for_public: false`); Verlagsname vorläufig „Emfau Works“.

## Nächste konkrete Arbeit
Cover: Werkzeug `pipeline/tools/cover.py` ist fertig (Motiv Tafel II Fig. 12 aus dem restaurierten Scan, nur umgefärbt; Texte aus config [cover] und product-facts). Sobald das Lulu-Template da ist:
`python tools/cover.py --config config/key-of-solomon-1889.toml --template <lulu-cover-template.pdf> --spine-in <Wert aus Template> --out local-artifacts/book/cover-print-ready.pdf`
Alle Maße kommen aus dem Template, nichts wird geschätzt. Die Layoutprobe `cover-layout-proof.pdf` (angenommener Rücken 0,5 in, rot markiert) ist NICHT druckbar.
Achtung Gestaltung: Der Gold-Ton auf Schwarz druckt bei Lulu als Ocker im CMYK-Druck, nicht metallisch. Große Schwarzflächen auf mattem Casewrap zeigen Abrieb und Fingerabdrücke. Beides im Probedruck bewerten.
Danach: Probedruck-Mängel einarbeiten.

## Reproduzieren
```
cd book/pipeline && pip install -r requirements.txt
python run.py --config config/key-of-solomon-1889.toml --jobs 4 restore
python run.py --config config/key-of-solomon-1889.toml build
python run.py --config config/key-of-solomon-1889.toml preflight
```
