# HANDOFF — Agent 03 (Restaurierung & Druckproduktion)

**Status: PARTIAL / NEEDS OWNER APPROVAL.** Innenteil technisch druckfertig (lokaler Preflight PASS). Keine Produktionsfreigabe: Cover, Lulu-Validator und Probedruck fehlen.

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
- Auf deinem Rechner liegt unter `local-artifacts/book/` und `book/` ein zweiter, unabhängiger Agent-03-Stand (Innenteil sha 2ee798f6…, Cover-Vorderseiten-Entwurf, eigene Doku). Ich habe ihn nicht überschrieben. Unterschiede: dort Bund nur 0,82 in, Limitierungsblatt weggelassen, Signatur wegretuschiert, Sichtprüfung erst ~16 Seiten. Brauchbar daraus: der Cover-Entwurf (echtes Pentakel aus Tafel II, nur umgefärbt). Verbindlich ist nur ein Stand: Empfehlung dieser hier (git, r2).
- Tafeln I, X, XIV und XV berühren die Scankante. Ob am Exemplar etwas fehlt, ist mit einem Digitalisat nicht entscheidbar (I-008).
- Ohne physischen Probedruck ist keine Aussage über Graustufen auf Creme-Papier belastbar.

## Tests / Prüfungen
`pytest`: 10/10 grün. `run.py preflight`: alle 8 Prüfungen PASS. Font-Check extrahiert das Fontprogramm tatsächlich.

## Offene Risiken
1. Druckfähiges Cover fehlt (I-013; nur Vorderseiten-Entwurf auf deinem Rechner), blockiert den Lulu-Upload.
2. Lulu-Validator kann beim Upload noch etwas bemängeln.
3. Tafelkanten (I-008).

## Entscheidungen für dich
- I-009: Vorbesitzer-Signatur und Limitierungsvermerk behalten oder entfernen? (Empfehlung: behalten, Provenienz ist Verkaufsargument für ein Faksimile.)
- I-010: Tafeln auf 78–83 % des Textmaßstabs akzeptieren oder schmalere Ränder nur auf Tafelseiten? (Empfehlung: nach Probedruck entscheiden.)
- I-008: Zweites Digitalisat suchen lassen? (Empfehlung: ja, kurz, nur für 4 Tafeln.)
- Standard- oder Premium-SW-Druck (Agent 02 kalkuliert).
- Probedruck bestellen (kostenpflichtig, nur mit deiner Freigabe).

## Übergabe an andere Agenten
- Agent 02: Seitenzahl 160 (gerade), Spezifikation unverändert. Bitte neu kalkulieren, Lulu-Projekt anlegen, Innenteil hochladen, Cover-Template für 160 Seiten exportieren.
- Agent 01: product-facts.json r2; Vorschaubilder nicht öffentlich freigegeben (`preview_assets_approved_for_public: false`); Verlagsname vorläufig „Emfau Works“.

## Nächste konkrete Arbeit
Cover nach Lulu-Template bauen und preflighten; nach Probedruck Mängel einarbeiten.

## Reproduzieren
```
cd book/pipeline && pip install -r requirements.txt
python run.py --config config/key-of-solomon-1889.toml --jobs 4 restore
python run.py --config config/key-of-solomon-1889.toml build
python run.py --config config/key-of-solomon-1889.toml preflight
```
