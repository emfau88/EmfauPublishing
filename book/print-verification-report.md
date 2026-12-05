# Nachweisbericht Druck-PDF (Revision r2.2)

Datei: `interior-print-ready.pdf`, 160 Seiten, 105 798 436 Bytes
SHA-256: `bdaa496fb84aae5bbf76cb44e30dbebe57fef2adb427511c8e9e18c9b9b0d43c`
Ohne Vorschau-Wasserzeichen. Der Text „PREVIEW“ oder „not for print“ kommt im PDF nicht vor, geprüft per Textextraktion. Das Wasserzeichen trägt nur `preview.pdf`.

## 1. Vollständigkeit und Reihenfolge

| Quelle (Wellcome b24884431, 166 Scans) | Anzahl | Im Buch |
|---|---|---|
| Einband, Vorsätze, Leerblätter, IA-Testtafel (Canvas 1–4, 163–166) | 8 | nicht reproduziert (kein Teil des gedruckten Buchblocks), siehe page-mapping.csv |
| Textseiten inkl. Vorspann und Verlagsanzeigen | 127 | reproduziert |
| Tafeln I–XV | 15 | reproduziert |
| historische Leerseiten (Tafelrückseiten, Rückseite Limitierungsblatt) | 15 | als Leerseiten an Originalposition |
| Titelrückseite mit modernem Bibliotheksetikett (Canvas 10) | 1 | als Leerseite (Etikett gehört nicht zur Ausgabe 1889) |
| neu: Titel, Editionshinweis | 2 | S. 1–2 |
| **Summe Buch** | **160** | gerade, Seite 1 rechts |

**Automatischer Abgleich jeder Scanseite gegen ihren Original-Scan** (`pipeline/tools/verify_interior.py`, Ergebnis `local-artifacts/book/interior-verification.csv`). Jede der 142 Seiten mit Druckinhalt wurde gerendert und per Merkmalsregistrierung (ORB + RANSAC) auf den Original-Scan gelegt.
- Reihenfolge: Canvas-Nummern steigen über das ganze Buch streng an. Es gibt keine Vertauschung und keine Dublette.
- Inhaltsgleichheit: NCC Median 0,984, Minimum 0,883 (S. 152, dort wurde der Stempel entfernt).
- Fehlende gedruckte Tinte (`printed_missing`): auf 141 Seiten höchstens 0,15 %, das ist Rauschen an Strichkanten. Einzige Ausnahme ist S. 152 mit 14,5 %, das ist der entfernte Bibliotheksstempel (gewollt, I-002).
- Grenze der Methode: Komponenten, die den Scanrand berühren, gehen nicht in die Zählung ein. Diese Stellen sind von Hand gesichtet (I-008, Abschnitt 4).

## 2. Effektive Bildauflösung
Es gibt keine Hochskalierung. Eingebettet sind die nativen Scanpixel der Wellcome-Vollauflösung, die nur durch die Platzierung verkleinert werden.
- Textseiten: 338–402 ppi. Einheitlicher Satzmaßstab; die Papierhöhe der Vorlage wird mit 9,38 in wiedergegeben.
- Tafeln: 423–465 ppi, auf 78–83 % des Textmaßstabs verkleinert, damit sie in die Sicherheitszone passen (I-010).
- Lulu-Vorgabe: ≥ 300 ppi, höchstens 600 ppi sinnvoll. Erfüllt.

## 3. Beschnitt, Bundsteg, Ränder
- Seitengröße 7,25 × 10,25 in inkl. 0,125 in Beschnitt. TrimBox 7 × 10 in, BleedBox = MediaBox.
- Kein Bild reicht in den Beschnitt; außerhalb des Satzspiegels ist alles Papierweiß. Beschnitttoleranz ist deshalb unkritisch.
- Gemessene Mindestabstände aller Bildrahmen zur Schnittkante: Bund **1,00 in**, außen 0,60 in, oben 0,60 in, unten 0,70 in.
- Lulu: Sicherheitsrand 0,5 in, Bund mindestens 0,7 in, empfohlen 1,0 in. Erfüllt, beim Bund auf Empfehlungsniveau.

## 4. Externes Review vom 05.12. (Vorschau): Umsetzung
| Punkt | Umsetzung | Rest |
|---|---|---|
| Scanränder und Schatten S. 6, 72, 94, 121 | Alle 15 Tafeln: Restschatten im äußeren Randband per Flachfeld aufgehellt, nur heller Grauschleier, Striche bleiben proportional. Papierkanten-Linien auf 5 Tafeln aus dem Zuschnitt genommen bzw. per Kasten entfernt. Ein Schnittschutz bricht den Build ab, sobald ein Zuschnitt Druck anschneiden würde; er hat zwei zu weite Zuschnitte verhindert (das „g“ in *consecrating* auf Tafel I, der Kreis von Fig. 39). | Wo eine Kantenlinie direkt an Druck stößt, bleibt ein Haarstrich stehen (S. 6 rechts, S. 124 rechts). Tafel XIII links bleibt unbeschnitten, weil das Messer (Fig. 61) die Scankante berührt. |
| Feine Zeichen, Alphabettafel S. 153 | Bei 300 dpi Druckauflösung geprüft: Linien und kleine Kreise geschlossen, kein Strich gebrochen. Abgleich: printed_missing 0,0. | Strichränder im früheren Schattenbereich der Tafeln sind um ca. 1 px (0,06 mm) heller. Kein Strich fehlt. |
| Vollständigkeit/Reihenfolge | Abschnitt 1 | – |
| Limitierungsblatt S. 4 | unverändert aus dem Scan; Klarstellung auf S. 2 | – |
| Volle PDF ohne Wasserzeichen | siehe oben | – |
| DPI, Beschnitt, Bund, Lulu | Abschnitte 2, 3, 5 | – |

Vorher/nachher-Einzelseiten in 300 dpi: `review-r2.2/S004…S153-{vorher-r2.1,nachher-r2.2}.png`.

## 5. Lulu-Konformität (print-spec r1/r2, Paket 0700X1000.BW.STD.CW.060UC444.MXX)
| Anforderung | Ist | Ergebnis |
|---|---|---|
| Seitengröße inkl. Beschnitt 7,25 × 10,25 in, einheitlich, ohne Rotation | ja | PASS |
| Seitenzahl 24–800, gerade | 160 | PASS |
| Nur Graustufen (kein RGB/CMYK) | alle Bilder DeviceGray | PASS |
| Keine Transparenz | keine SMask | PASS |
| Schriften eingebettet | 2 × EB Garamond, Fontprogramm extrahiert | PASS |
| ≥ 300 ppi | min. 338 | PASS |
| Sicherheitsrand 0,5 in, Bund ≥ 0,7 in | 0,6 / 1,0 in | PASS |
| Lulu-Upload-Validator | noch nicht ausgeführt (Upload durch Eigentümer) | offen |
| Physischer Probedruck | ausstehend | offen |

Nicht bewiesen und erst mit dem Probedruck prüfbar: wie die Graustufen auf 60# Creme wirken und ob die feinsten Tafellinien beim Standard-SW-Druck erhalten bleiben.


## 4a. Tafelkanten gegen zweites Exemplar (I-008, 05.12.2026)

Vergleichsquelle S-07: de Laurence 1914, ein fotomechanischer Nachdruck der Mathers-Tafeln von einem anderen Exemplar, Scan der BYU (ca. 150 ppi). Das ist kein 1889-Redway-Exemplar; ein freies zweites Digitalisat der Erstausgabe mit Tafeln war nicht auffindbar. Verglichen wurde Seite an Seite bei gleicher Höhe (1440 px), dazu Ausschnitte am kritischen Rand und das Druck-PDF.

| Tafel | kritische Kante | S-07 | Ergebnis |
|---|---|---|---|
| I | linker Kreis | nicht enthalten | nicht gegengeprüft |
| X | linke Außenringe Fig. 42/44 | vollständig, gleicher Inhalt | kein Verlust |
| XIV | oben, links, rechte hebräische Zeilen (Fig. 71, 73, 76, 85, 93) | Zeilenanfänge (rechts) und Figuren identisch | kein Verlust |
| XV | rechte Tabellenspalte „Powers of the Letters“ | identisch; im Druck-PDF S. 153 Außenlinie doppelt geschlossen | kein Verlust |

Folge: kein Eingriff, nichts übernommen. Grenze: Die Auflösung von S-07 reicht für Vollständigkeit, nicht für Feinheiten der Strichführung.
