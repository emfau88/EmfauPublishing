# Deine Schritte im Lulu-Konto — kompakt

Stand 05.12.2026 · Innenteil **r2.2**: `interior-print-ready.pdf`, 160 Seiten, SHA-256 `bdaa496fb84aae5bbf76cb44e30dbebe57fef2adb427511c8e9e18c9b9b0d43c`, 105.798.436 Bytes. Cover: `cover-print-ready.pdf`, 1.197.105 Bytes, SHA-256 **noch in Klärung** (Agent 03 meldete b9136742…4877c5, die Ablage-Datei hat 32f6dfb8…d9399a). Vor dem Upload den finalen Hash aus `book/product-facts.json` nehmen (Ablage `/mnt/project-files/emfau/book/` bzw. lokal `local-artifacts\book\agent03-cloud-r2\`). Nur diese beiden Dateien hochladen. Zugangs-, Steuer- und Zahlungsdaten gibst nur du ein.

## A. Vorbereiten (5 Min., kostenlos)

1. Innenteil und Cover prüfen. In PowerShell: `Get-FileHash .\interior-print-ready.pdf -Algorithm SHA256` und `Get-FileHash .\cover-print-ready.pdf -Algorithm SHA256`. Beide Hashes müssen exakt wie oben lauten.
2. Optional, für Agent 03: Cover-Template für 160 Seiten aus Lulus öffentlichem Generator laden (kein Login nötig): [Template-PDF](https://api.lulu.com/cover/api/v1/template/?binding_type=CW&mode=full&interior_height=10&interior_width=7&num_pages=160&pages_per_inch=444&target=print&theme=lulu2). Speichern als `local-artifacts/commerce/lulu-cover-template-160p.pdf`. Lulu erzeugt die Datei bei jedem Abruf neu, daher ändert sich ihr Hash. Die Maße bleiben gleich (Gesamt 16,375 × 11,75 in, Rücken 0,625 in). Das Cover ist bereits danach gebaut, der Schritt ist nur zur Kontrolle.

## B. Entwurf anlegen (15 Min., kostenlos, nichts veröffentlichen)

3. lulu.com → **Erstellen** → **Gedrucktes Buch** → „Veröffentlichung Ihres Buches (Verkauf im Handel)“ → **Lulu-Buchshop**.
4. **Buchdetails:** Titel `The Key of Solomon the King (Clavicula Salomonis)`, Sprache English, Kategorie Religion/Spiritualität bzw. Okkultismus.
5. **Copyright:** Lizenz Public Domain (Bezeichnung im UI prüfen), **keine ISBN**, Mitwirkender `S. Liddell MacGregor Mathers` als Übersetzer/Herausgeber. Imprint vorerst leer lassen oder Platzhalter.
6. **Gestalten:** Innenteil-PDF hochladen → **Executive 7 x 10 in · Hardcover Case Wrap · Standard Black & White · 60# Cream Uncoated · Matte**.
7. **Prüfmeldungen** von Lulu wörtlich notieren (Screenshot ohne persönliche Daten) → an mich bzw. Agent 03.
8. Cover-Bereich → **Download Template** → kurz vergleichen: Rücken muss 0,625 in sein. Bei Abweichung gilt das Projekt-Template, dann bitte melden.
9. `cover-print-ready.pdf` hochladen → Vorschau prüfen (Rücken mittig, nichts Wichtiges im 0,625-in-Umschlag oder Gelenk).
10. Projekt speichern, Zugriff **Privat**, **nicht** „Bestätigen und veröffentlichen“.

## C. Probedruck (kostet Geld, erst nach deiner Freigabe)

11. Bestellung aus dem Projekt zum Druckpreis (Autorenrabatt automatisch), Lieferadresse Deutschland, **Priority**.
12. Empfehlung: **zwei Exemplare, Standard und Premium S/W** (siehe D). Für das zweite Exemplar die Druckqualität auf Premium umstellen und bestellen (oder Projekt duplizieren). Danach auf die gewählte Variante zurückstellen.
13. Prüfen nach `book/physical-proof-checklist.md`.

## D. Standard vs. Premium S/W — Empfehlung

| | Standard B&W | Premium B&W |
|---|---|---|
| Druck pro Exemplar (160 S.) | 17,14 USD · 13,59 EUR | 19,06 USD · 15,75 EUR (+1,92 USD / +2,16 EUR) |
| Erlös bei 39,95 USD / 34,95 EUR | 18,25 USD · 17,09 EUR | 16,71 USD · 15,36 EUR (−8 % / −10 %) |
| Lulu-Empfehlung | Text und wenig Grafik | Graustufenbilder, hoher Kontrast |
| Unser Inhalt | Text und Pentakel sind Strichzeichnungen | aber jede Seite ist ein gereinigter Graustufen-Scan |

**Empfehlung:** Beide in einer Sendung bestellen. Druck 29,34 EUR, Versand Priority nach DE ab 12,67 EUR für ein Exemplar, für zwei etwas mehr (genaue Summe zeigt der Warenkorb), zzgl. ggf. USt. **Ungefähr 45 EUR insgesamt.** Ohne physischen Vergleich wäre jede Festlegung geraten. Entscheidungsregel nach dem Vergleich: Standard nehmen, wenn Fußnoten, hebräische Zeichen und feine Tafellinien gleich gut lesbar sind und kein sichtbares Raster oder Banding in Flächen auftritt. Premium nur, wenn der Unterschied mit bloßem Auge klar ist; der Mehrpreis kostet rund 1,5–1,7 pro verkauftem Buch.

## E. Danach

- Mängel → Agent 03 (neue Revision, neuer Hash).
- Abnahme → Preis freigeben → Zugriff **Ausgewählter Zugriff** (nur per Link kaufbar) → Produkt-URL an mich. Die Website bleibt gesperrt, bis du ausdrücklich freigibst.
