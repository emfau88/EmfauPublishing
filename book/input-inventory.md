# Input-Inventar (Agent 03)

Stand 2026-12-05. Erzeugt mit `run.py inventory`; Rohdaten: `local-artifacts/book/inventory.json`. Alle Quellen unverändert (nur gelesen). Pfade relativ zum Projektordner.

| Datei | Bytes | SHA-256 | Seiten | Seitengröße | eff. DPI (min/med/max) | Befund |
|---|---|---|---|---|---|---|
| `found/Key_of_Solomon_7x10_Layout_Prototype.pdf` | 152,386 | `43cb4f9945ceedff…` | 16 | 7.0x10.0 in | None/None/None | 16-seitiger Layout-Prototyp (Text, keine Scans) |
| `found/Key_of_Solomon_Lulu_7x10_Facsimile.pdf` | 109,512,440 | `56b54ef7c45f8999…` | 160 | 7.0x10.0 in | 270.2/270.2/308.6 | bisherige Druckfassung; 7x10 ohne Beschnitt; Bilder 1756x2534 px (80 % der Quelle); Fonts EB Garamond eingebettet; Producer PyMuPDF |
| `found/Key_of_Solomon_original_1889_scan.pdf` | 7,278,617 | `b3a083432de658c4…` | 166 | 17 versch. (IA-Platzhalter-DPI) | 166.7/500.0/500.8 | Internet-Archive-PDF; enthält je Seite JP2 in voller Auflösung (2201x3172 px u.a.) + Vorschauebene; identisch mit IA-Datei (gleicher Hash) |
| `found/The_Key_of_Solomon_the_king_(Clavicula_Salomonis)_(IA_b24884431).pdf` | 7,278,617 | `b3a083432de658c4…` | 166 | 17 versch. (IA-Platzhalter-DPI) | 166.7/500.0/500.8 | byte-identisch mit Key_of_Solomon_original_1889_scan.pdf |
| `found/key_of_solomon_interior_layout_prototype_7x10.pdf` | 127,413 | `f3a495bdd6335a1f…` | 16 | 7.0x10.0 in | None/None/None | 16-seitiger Layout-Prototyp (ältere Variante) |
| `found/key_of_solomon_restored_facsimile_7x10_lulu.pdf` | 26,199,570 | `530da9718f9fbf05…` | – | – | – | **beschädigt**: RuntimeError: code=7: Invalid number of pages (nur 36 von 160 Seitenobjekten, kein xref) |

## Master-Quelle

`inputs/wellcome-iiif-b24884431/`: 166 JPEG (IIIF `full/max`), 112,126,612 Bytes, dazu `manifest.json`, `work.json` (Lizenz: Public Domain Mark), `SHA256SUMS.txt` (am 2026-12-05 vollständig verifiziert, `sha256sum -c` ohne Fehler). Pixelmaße: Textseiten 2201x3172 px, Tafeln 2282-2510 x 3232-3474 px. Download am 2026-12-05 von iiif.wellcomecollection.org über den Rechner des Eigentümers.

Vollständige SHA-256-Werte stehen in `local-artifacts/book/inventory.json` bzw. in `SHA256SUMS.txt`.

## Fehlende Eingaben

- Keine Coverentwürfe oder Coverdateien gefunden (Suche in Documents, Downloads, Desktop, OneDrive nach *solomon*).
- Kein Lulu-Cover-Template (entsteht erst nach Innenteil-Upload).
