# Restaurierungs-Audit: The Key of Solomon (Redway 1889)

Stand 2026-12-05, Agent 03. Belege: `book/page-mapping.csv` (175 Zeilen), `book/issues.csv` (13 Befunde), Render und Vergleiche unter `local-artifacts/book/` (nicht im Repo).

## Kurzurteil

**Die bisherige Druckfassung war nicht druckfähig.** Sie ist inhaltlich vollständig für den Hauptteil, aber sie hätte 14 Seiten als dunkle grau-schwarze Flächen gedruckt, verletzt das Lulu-Seitenformat (kein Beschnitt) und den Sicherheitsrand bei Tafeln, wirft 20 % der verfügbaren Scanauflösung weg und lässt einen Bibliotheksstempel sowie Bundschatten stehen. Für ein Produkt mit Premiumpreis wäre das ein Reklamationsfall gewesen.

**Die neue Fassung** (`local-artifacts/book/interior-print-ready.pdf`, 160 Seiten, SHA-256 `de8ba214…8380`) ist aus den unveränderten Vollauflösungs-Scans der Wellcome Collection reproduzierbar neu erzeugt, besteht den lokalen Preflight und behebt alle oben genannten Mängel. Sie ist **kein freigegebenes Produkt**: Cover, Lulu-Validator, Probedruck und vier Eigentümerentscheidungen fehlen (siehe unten).

## Quelle und Edition

- Wellcome Collection, Work `xhh2qvud`, Digitalisat `b24884431`, Lizenz laut Katalog-API: Public Domain Mark. 166 Bilder (Canvases).
- Die vorhandene „Original-Scan“-PDF (7,28 MB, Internet Archive) enthält dieselben Bilder in voller Auflösung als JPEG 2000. Die bisherige Fassung wurde nachweislich aus dieser Bildquelle erzeugt (Registrierung: Maßstab konstant 0,7985 auf allen 142 geprüften Seiten).
- Master für die neue Fassung: IIIF `full/max` JPEGs, Hashes in `SHA256SUMS.txt` verifiziert.

## Methode

1. Inventar aller Dateien mit SHA-256, Seitenboxen, eingebetteten Bildern, effektiver Auflösung, Fonts (`input-inventory.md`).
2. Seitenanalyse jedes Canvas (Leerseite, Inhaltsrahmen, Farbstempel, Schärfe) und jeder Seite der alten Fassung.
3. Automatische Zuordnung (Bildmerkmale + monotones Alignment), danach **geometrische Verifikation jedes Paares**: ORB-Merkmale + RANSAC-Registrierung, Korrelation (NCC) der Tintenbilder, Anteil abgeschnittener bzw. fehlender Original-Tinte.
4. Visuelle Prüfung: Kontaktbögen aller 166 Original-, 160 Alt- und 160 Neuseiten, Doppelseiten-Kontaktbögen der neuen Fassung, Detailprüfung bei Druckauflösung für 11 Seiten (Text, Tafeln mit Hebräisch, blaue Tafeln, Stempelseite, Leerseite, Titelei).

**Ehrliche Grenze:** Alle Seiten wurden visuell auf Thumbnail-Ebene geprüft, nur 11 Seiten im Detail bei Druckauflösung. Kein Zeichen-für-Zeichen-Textvergleich (kein OCR); die Gleichheit des Inhalts ist für die alte Fassung über die Registrierung belegt (NCC Median 0,947, keine abgeschnittene Tinte über 1,5 %), für die neue Fassung durch die Methode (keine Inhaltsbearbeitung außer protokollierten Eingriffen).

## Ergebnisse der Seitenzuordnung

| Bereich | Original (Canvas) | Alte Fassung | Neue Fassung |
|---|---|---|---|
| Einband, Vorsatz mit Barcode, Leerblatt, IA-Platzhalter | 1–4 | weggelassen | weggelassen |
| Neu gesetzte Seiten | – | S. 1, 3, 4, 5 (Titel, Note, Zwischentitel) + S. 2 leer | S. 1 Titel, S. 2 Editionshinweis |
| Schmutztitel, Limitierungsvermerk, Leerseite | 5–7 | **fehlen** | S. 3–5 |
| Frontispiz Plate I, Titel, Titelrückseite | 8–10 | S. 6–8 | S. 6–8 (Titelrückseite leer gesetzt, Bibliotheksetikett entfernt) |
| Vorwort bis S. 115, alle 15 Tafeln und 15 Tafel-Leerrückseiten | 11–157 | S. 9–155, vollständig, Reihenfolge korrekt | S. 9–155 |
| Directions to Binder, List of Subscribers | 158–159 | S. 156–157 | S. 156–157 |
| Verlagsanzeigen George Redway | 160–162 | **fehlen** | S. 158–160 |
| Leere Vorsätze, Rückdeckel | 163–166 | 3 leere Füllseiten S. 158–160 | weggelassen |

Seitenparität: Gedruckte S. 1 des Originals liegt in beiden Fassungen auf einer rechten Seite; jede Tafel behält ihre Position und ihre Gegenüberseite.

## Die alte Verdachtsliste ist geklärt

Die Seiten 71, 76, 77, 82, 83, 87, 92, 93, 98, 99, 104, 122, 123, 154 der alten Fassung sind **genau die 14 historischen Leerrückseiten der Tafeln** (Tafeln wurden einseitig auf eigenen Blättern gedruckt). Sie sind absichtlich leer und gehören hinein. Der Fehler war ihre Bearbeitung: die Hintergrundnormalisierung hat das leere Papier in großflächige dunkle Verläufe verwandelt (Beleg `compare/C073_3way.jpg`). Seite 152 enthält den Wellcome-Stempel. Der Preflight der neuen Fassung meldet dieselben 14 Seiten plus S. 5 und S. 8 als leer, diesmal als reines Papierweiß, alle beabsichtigt.

## Technische Werte

| | Alte Fassung | Neue Fassung |
|---|---|---|
| Seitengröße | 7,00 x 10,00 in (kein Beschnitt) | 7,25 x 10,25 in, TrimBox 7 x 10 |
| Bildpixel je Textseite | 1756 x 2534 (heruntergerechnet) | native Scanpixel, auf Inhaltsrahmen zugeschnitten |
| effektive Auflösung | 270 dpi | Text 338–402, Tafeln 423–465 dpi |
| Reproduktionsgröße (Papierhöhe der Vorlage) | 9,38 in | 9,38 in (gleich groß, r2) |
| Bundsteg Text | ca. 0,85–0,9 in | 1,0 in (Lulu-Empfehlung) |
| Tafeln im Sicherheitsrand | teils bis 0,3 in an der Kante | alle innerhalb 0,5 in |
| Leerseiten | 14 dunkle Flecken | Papierweiß |
| Dateigröße | 109,5 MB | 106,7 MB |

Hinweis zur Auflösung: Der höhere dpi-Wert ist kein künstlicher Gewinn. Er entsteht, weil die volle Quellauflösung erhalten bleibt **und** die Seite etwas kleiner reproduziert wird. Die tatsächliche Detailmenge entspricht der des Wellcome-Scans, nicht mehr.

## Offene Punkte vor einer Freigabe

1. **I-008 Tafelvollständigkeit (P1):** Auf Tafeln I, X, XIV, XV berührt Inhalt die Scankante. Ob ein schmaler Streifen fehlt, lässt sich mit einem Exemplar nicht entscheiden. Die alte Fassung hat dasselbe Problem. Abhilfe: Vergleich mit einem zweiten Digitalisat derselben Ausgabe.
2. **I-009 entschieden (05.12.):** Vorbesitzer-Signatur (Schmutztitel, Titel) und Limitierungsvermerk bleiben; der Editionshinweis stellt klar, dass die Limitierung nur die Ausgabe von 1889 betrifft.
3. **I-010 Eigentümerentscheidung:** Tafeln werden auf 78–83 % des Textmaßstabs (absolut so groß wie in der alten Fassung minus Sicherheitsrand) verkleinert, damit sie in die Sicherheitszone passen.
4. **I-013 Cover blockiert:** Lulu-Template für 160 Seiten nötig.
5. Lulu-Upload-Validator und physischer Probedruck (I-011).
