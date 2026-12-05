# Änderungsprotokoll der neuen Fassung (Revision 2026-12-05.r2.2)

Jede Änderung gegenüber den Quellbildern (`inputs/wellcome-iiif-b24884431/`). Parameter: `book/pipeline/config/key-of-solomon-1889.toml` und `emfau_pipeline/restore.py` (DEFAULTS). Pro Seite protokolliert in `local-artifacts/book/restored/C###.json`.

## Auf allen reproduzierten Seiten (Canvas 5–162)

| Schritt | Methode | Parameter | Wirkung | Risiko / Schutz |
|---|---|---|---|---|
| Graustufen | Luminanz ITU-R 601 | – | Farbe entfällt (S/W-Druck) | blaue Tafelpapiere werden weiß; dokumentiert im Editionshinweis |
| Schräglage | Projektionsprofil, nur bei ≥ 0,08° | ±2°, Schritt 0,05° | gedreht: C096 +0,70°, C123 +0,50°, C127 −0,25° (siehe JSON); 155 Seiten unverändert | bikubische Interpolation nur auf diesen 3 Seiten |
| Hintergrund | Division durch geschätzten Papierton (Closing + Glättung) | Kernel 15 px auf 1/8-Bild | Vergilbung, Stockflecken, Bundschatten, Durchschlag weg | keine Schwelle, Kantenglättung bleibt (Test `test_restore_preserves_ink_and_whitens_paper`) |
| Tonwertkurve | Weißpunkt 90. Perzentil Papier, Schwarzpunkt 2. Perzentil Tinte, weiches Knie ab 0,86 | siehe DEFAULTS | sattes Schwarz, reines Papierweiß | feine Linien und Vokalpunkte im Detail geprüft (C074, C096, C155) |
| Randstreifen | Spalten/Zeilen am Rand mit Median < 232 | max. 8 % | nur Grauwerte ≥ 110 auf Weiß; dunkle Linien bleiben | auf C074 zuerst Ring angeschnitten, deshalb auf „nur Grauschleier“ umgestellt |
| Kantenlinien | dünne Linien parallel an der Bildkante | dünn ≤ 0,6 %, lang ≥ 10 % | 18 Seiten, Liste in JSON (`edge_lines_removed`) | Linien quer zur Kante bleiben |
| Zuschnitt + Satz | Inhaltsrahmen + 2 mm, Skalierung über Papierhöhe, einheitlicher Maßstab | K = 9,384 in (r2; r1: 8,597) | gleichbleibende Schriftgröße, Bund 1,0 in | Tafeln 78–83 % des Textmaßstabs (I-010); Prüfung `ink_outside_crop_px` im build-log |
| Kodierung | JPEG Graustufen, Qualität 92 | – | 106,7 MB | keine Neuabtastung |

Nicht angewendet: Staubentfernung (`despeckle=false`), Schärfung, Hochskalierung, KI-Verfahren, Retusche von Text, Hebräisch oder Pentakeln.

## Seitenbezogene Eingriffe

| Canvas | Neue Seite | Eingriff | Begründung | Beleg |
|---|---|---|---|---|
| 154 (S. 114) | 152 | Stempel entfernt: Kasten x 0,08–0,62 / y 0,72–0,97; 67 vollständig innen liegende Komponenten entfernt, 0 geschützt | Bibliotheksstempel des 20. Jh., nicht Teil der Ausgabe | `restored/C154.json`, `compare/C154_3way.jpg` |
| 10 | 8 | als Leerseite gesetzt | enthält nur modernes Bibliotheksetikett und Signatur BVA.CA | `page-mapping.csv` |
| 1–4, 163–166 | – | weggelassen | Einband, Vorsatz mit Barcode, IA-Platzhalter, leere Vorsätze | `page-mapping.csv` |

## Neu hinzugefügte Seiten

- S. 1 Titel der Ausgabe, S. 2 „About this edition“ (Englisch). Schrift EB Garamond (OFL), eingebettet. Verlagsangabe vorläufig „Emfau Works“ (Betreiber, keine erfundene Marke). Texte in `[frontmatter]` der Konfiguration.

## Bewusst beibehalten

- Handschriftliche Vorbesitzer-Signatur auf C5 und C9, Limitierungsvermerk C6 (I-009, Eigentümerentscheidung).
- Alle 15 Tafel-Leerrückseiten (Tafelpositionen).
- Druckfehler und Unregelmäßigkeiten von 1889.

## Revisionen
- r1: erster Stand (Text zu klein, siehe I-014).
- r2: Satzspiegel korrigiert (strict_ink_bbox, 75. Perzentil), Vorspann mit vollem Rahmen (Signatur und Bleistiftnummer vollständig).
- r2.1: Editionshinweis S. 2 ergänzt: „The limitation notice on page 4 (“Only 500 copies produced”) refers solely to the original edition of 1889. This facsimile edition is not limited or numbered.“ Alle Scanseiten bildidentisch zu r2.
- r2.2: externes Review. Tafeln: Restschatten im äußeren Randband per Flachfeld aufgehellt (`edge_shadow_flatten`, nur Hintergrund 168–250, Striche proportional; Strichränder im früheren Schatten ca. 1 px heller). Papierkanten-Linien auf C008, C080, C096, C102, C126 per `crop_inset_px` bzw. `erase_boxes` entfernt; ein Schnittschutz (`components_cut_by`) bricht ab, wenn Druck angeschnitten würde. Nachweis: print-verification-report.md.

## 05.12.2026 – Cover und I-008
- Cover nach Lulu-Template 160 S. gebaut (sha `32f6dfb8e590…399a`). cover.py nutzt jetzt die Casewrap-Deckelfläche 7,25 × 10,5 in und prüft Gesamtmaß gegen Wrap und Rücken; Goldrahmen von 0,41 auf 0,65 in nach innen (Versatz bis 0,125 in möglich).
- I-008: Tafeln X, XIV, XV gegen de Laurence 1914 (S-07) verglichen, kein Verlust, kein Eingriff. Innenteil unverändert (sha `bdaa496f…d43c`).

## 05.12.2026 – finales Cover
- Gestaltung des Cover-Kits r1 übernommen (Titelhierarchie, Textur, Ornamente, Tafel IX Fig. 40, gegliederte Rückseite), Lulu-Maße und Sicherheitszonen beibehalten. sha `8aef4c36…fb7c`. Prüfversion mit Template-Linien und Vorschauen vorn/hinten/Rücken.
- Rückseitentext: „identified“ gestrichen, Limitierungssatz aus product-facts, Zusatz „ohne Neuzeichnen“ (belegt durch edition_note).
