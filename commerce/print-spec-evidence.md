# Belege zur Druckspezifikation — `print-spec.json` r1

Abrufdatum aller Quellen: **05.12.2026**. Abruf durch Agent 02 über Web-Fetch (Hilfecenter) und über den eingebauten Browser auf dem Rechner des Eigentümers (Lulu-Kalkulator; Werte direkt aus den Antworten der öffentlichen Lulu-GraphQL-Schnittstelle `api.lulu.com/graphql/`, die der Kalkulator selbst verwendet). Kein Login, keine Kontodaten.

Legende: **F** = bestätigter Fakt aus Primärquelle · **A** = Annahme/Ableitung · **O** = offen

| Parameter | Wert | Status | Beleg |
|---|---|---|---|
| Format 7×10 in verfügbar | „Executive (7 x 10 in / 178 x 254 mm)“ | F | Kalkulator lulu.com/pricing, Größenauswahl |
| Casewrap für 7×10 | verfügbar, 24–800 Seiten | F | podPackages: `0700X1000.BW.STD.CW.060UC444.MXX` minPages 24, maxPages 800 |
| Linen Wrap für 7×10 | **nicht verfügbar** („Option not available“) | F | Kalkulator; podPackages enthält LW nur für 5.5×8.5, A5, 6×9, 6.14×9.21, A4, US Letter |
| Creme-Papier + S/W + Casewrap + Matt in einer Kombination | verfügbar | F | Kalkulator zeigt Preis 13,59 EUR (160 S.) für exakt diese Auswahl; Package-ID oben |
| Farbdruck auf Creme | **nicht verfügbar** bei 7×10 (FC nur 060UW/080CW) | F | podPackages-Liste |
| Retail-Distribution | nicht verfügbar für diese Konfiguration | F | Kalkulator: „This configuration doesn’t currently support retail distribution.“; Retail-Ausschlüsse-Artikel (Amazon: alle Hardcover ausgeschlossen) |
| Beschnitt | 0,125 in / 3,175 mm, in Seitengröße enthalten | F | PDF-Einstellungen (help.lulu.com …64000255519); Book Creation Guide |
| Seitengröße Innenteil | 7,25 × 10,25 in | A (abgeleitet) | Regel „Endformat + Beschnitt“, Beispiel 6×9 → 6,25×9,25 im PDF-Artikel |
| Sicherheitsrand Innenteil | 0,5 in alle Seiten + mind. 0,2 in Bund | F | PDF-Einstellungen |
| Empfohlener Innenrand | 1,0 in bei 151–400 Seiten | F | Book Creation Guide, Tabelle Bundzuschlag |
| Einseitiges Layout, Seite 1 = rechts | ja | F | PDF-Einstellungen |
| Schriften | eingebettet oder in Pfade | F | PDF-Einstellungen |
| Transparenzen | reduzieren; Vektoren rastern | F | PDF-Einstellungen |
| Sicherheit/Passwort | nicht erlaubt | F | PDF-Einstellungen |
| Schnittmarken | nicht erlaubt | F | PDF-Einstellungen |
| Auflösung | 300 ppi; Guide: 300–600 ppi komplex, 150 ppi einfache Grafik | F | PDF-Einstellungen; Book Creation Guide |
| Schwarz / TAC / Tonwerte | 100 % K; TAC ≤ 270 %; keine Tonwerte < 20 % | F | PDF-Einstellungen |
| Graustufenbilder | Graustufen-Farbraum, Gamma 2,2–2,4 | F (für Farbbücher formuliert) | PDF-Einstellungen; Übertragung auf S/W-Bücher = A |
| PDF-Version / PDF/X | keine Vorgabe | O | in keiner geprüften Quelle genannt |
| Dateigrößenlimit | keine Angabe | O | — |
| Cover: Wrap | 0,75 in über Endformat hinaus | F | Casewrap-Artikel …64000308572 |
| Cover: Gelenk (Hinge) | ca. 0,25 in neben dem Rücken (vorn und hinten) | F | Casewrap-Artikel |
| Cover: Sicherheitsrand Hardcover | 0,75 in | F | PDF-Einstellungen (Guide nennt 0,5 in; strengerer Wert übernommen) |
| Cover: Rückentext | ≥ 0,125 in Abstand; kein Rückentext bei ≤ 80 Seiten | F | Casewrap-Artikel; Book Creation Guide |
| Cover: Elemente können bis 0,125 in wandern | ja | F | Casewrap-Artikel |
| Cover-Template | erst nach Innenteil-Upload im Projekt, Schritt Design → Download Template | F | Casewrap-Artikel |
| Rückenbreite für 160–170 S. | unbekannt | O | nur via Template; Guide-Tabelle nicht vollständig ausgelesen |
| Gerade Seitenzahl Pflicht? | unbekannt | O | — |

## Druckkosten (Herstellkosten pro Exemplar, ohne Versand/Steuer)

Quelle: `manufacturingCost` über api.lulu.com, 05.12.2026. Identisch mit dem Wert, den der Kalkulator anzeigt (Stichprobe 160 S. = 13,59 EUR).

| Konfiguration (alle matt) | Seiten | USD | EUR | GBP |
|---|---|---|---|---|
| 7×10 Casewrap, Std B&W, 60# Creme | 160 | 17,14 | 13,59 | 13,51 |
| | 166 | 17,37 | 13,74 | 13,69 |
| | 180 | 17,91 | 14,09 | 14,11 |
| | 200 | 18,68 | 14,59 | 14,70 |
| 7×10 Casewrap, Premium B&W, 60# Creme | 160 | 19,06 | 15,75 | 15,83 |
| | 166 | 19,36 | 15,98 | 16,10 |
| | 180 | 20,07 | 16,52 | 16,72 |
| | 200 | 21,08 | 17,29 | 17,60 |
| 7×10 Casewrap, Std B&W, 60# Weiß | 160 | 17,14 | 13,59 | 13,51 |
| 7×10 Casewrap, Premium B&W, 80# Weiß gestrichen | 160 | 19,97 | 16,66 | 16,84 |
| 7×10 Casewrap, Std Color, 60# Weiß | 160 | 19,97 | 17,67 | 15,83 |
| 7×10 Casewrap, Premium Color, 60# Weiß | 160 | 43,11 | 37,72 | 32,89 |
| 7×10 Paperback, Std B&W, Creme (Vergleich) | 160 | 8,32 | 7,05 | 6,62 |
| 6.14×9.21 Linen Wrap + Schutzumschlag, Std B&W, Creme (Code MNG) | 160 | 21,44 | 17,19 | 17,34 |
| 6.14×9.21 Linen Wrap + Schutzumschlag, Premium B&W, Creme | 160 | 23,36 | 19,35 | 19,66 |
| 6×9 Casewrap, Std B&W, Creme (Vergleich) | 160 | 14,68 | 12,09 | 11,25 |

Vollständige Rohdaten: `local-artifacts/commerce/lulu-api-snapshot-2026-12-05.json` (nicht versioniert).

## Kritische Bewertung der Zielkonfiguration

1. **7×10 ist richtig.** Das Original misst laut Wellcome-Katalog 26 cm Höhe; 7×10 in (25,4 cm) erlaubt ein Faksimile nahe 1:1. Kleinere Formate verkleinern Fußnoten und hebräische Zeichen.
2. **Linen Wrap mit Goldprägung wäre „hochwertiger“, gibt es aber nur bis 6.14×9.21.** Das hieße ca. 90 % Verkleinerung und +4,30 USD Druckkosten. Empfehlung: bei 7×10 Casewrap bleiben. Optional als spätere „Collector“-Variante prüfen.
3. **Creme ist richtig für ein Faksimile**, setzt aber voraus, dass Agent 03 den Papierton aus den Scans entfernt (sonst „Creme auf Creme“ = graue, schmutzige Seiten). Vollfarb-Faksimile mit Papierton wäre nur auf Weiß möglich und kostet mit Standard Color +2,83 USD; mit Premium Color unwirtschaftlich (43 USD Druck).
4. **Standard vs. Premium B&W ist die eigentliche Qualitätsfrage.** Lulu empfiehlt Premium für Graustufenbilder. Die Seiten sind Scans; Text und Pentakel sind Strichzeichnungen, das spricht für Standard. Ein Probedruck je Variante (zusammen ca. 30 EUR Druck + Versand) beendet die Diskussion mit Belegen statt Meinungen.
