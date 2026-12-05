# Emfau Restaurierungs-Pipeline

Reproduzierbare, nicht destruktive Restaurierung historischer Scans zu Lulu-Druck-PDFs. Originale werden nur gelesen.

## Installation
```
python -m venv .venv && . .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```
Getestet mit Python 3.13, PyMuPDF 1.28.6, OpenCV 4/5, numpy 2.x, Pillow 13.

## Pfade
Alle Pfade stehen relativ in `config/<buch>.toml` (`[paths].root` relativ zur Config-Datei). Alternativ `EMFAU_PROJECT_ROOT` setzen. Erwartet: Originalscans unter `inputs/…`, Arbeitsausgabe unter `local-artifacts/book/` (nicht in git).

## Ablauf
```
python run.py --config config/key-of-solomon-1889.toml inventory
python run.py --config ... analyze          # Seitenklassen, Inhaltsrahmen
python run.py --config ... contact          # Kontaktbögen
python run.py --config ... match            # Zuordnung alt ↔ Original (Alignment)
python run.py --config ... verify           # Bildregistrierung je Paar
python run.py --config ... restore [--pages 17,74] --jobs 4
python run.py --config ... build            # nach book/sequence.csv
python run.py --config ... preflight
```
Seitenfolge und Disposition jeder Seite steuert `book/sequence.csv` (`keep`, `keep_plate`, `keep_blank`, `blank`, `omit`, `new_title`, `new_edition_note`). Seitenbezogene Eingriffe nur über `[[restore.overrides]]` in der Config, damit alles nachvollziehbar bleibt.

## Tests
`python -m pytest -q tests` (12 Tests: Schräglage, Tintenerhalt, Despeckle, Stempel, Leerseiten, Alignment, Bundsteg, Font-Einbettung, Textrahmen, Randschatten, Schnittschutz).

## Für ein neues Buch
Neue Config + neue sequence.csv. Keine Codeänderung nötig, solange es SW-Text mit Tafeln ist.
