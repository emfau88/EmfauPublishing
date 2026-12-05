# Lulu-Entwurf und Probedruck — vorbereitet (r2, 160 Seiten)

Stand 05.12.2026 · Grundlage: `book/product-facts.json` r2.2 (PR #4, Commit c3f48f7), Innenteil SHA-256 `bdaa496fb84aae5bbf76cb44e30dbebe57fef2adb427511c8e9e18c9b9b0d43c` (105.798.436 Bytes). **Nichts davon ist ausgeführt.** Anlegen des Entwurfs braucht dein Lulu-Konto. Die Bestellung kostet Geld und braucht deine Freigabe.

## Schritt 1 — Entwurf anlegen und Innenteil hochladen (kostenlos, ca. 15 Min.)

1. Innenteil von `/mnt/project-files/emfau/book/interior-print-ready.pdf` auf deinen Rechner holen und vor dem Upload den Hash prüfen (Windows PowerShell: `Get-FileHash .\interior-print-ready.pdf -Algorithm SHA256`). Er muss exakt dem Hash oben entsprechen.
2. lulu.com → Erstellen → Gedrucktes Buch → „Veröffentlichung Ihres Buches (Verkauf im Handel)“ → **Lulu-Buchshop**.
3. Buchdetails: Titel „The Key of Solomon the King (Clavicula Salomonis)“, Sprache English.
4. Copyright: Lizenz Public Domain (UI prüfen), **keine ISBN**, Imprint vorerst leer bzw. Platzhalter, nicht veröffentlichen.
5. Design: PDF hochladen → Spezifikation **Executive 7 x 10 in · Hardcover Case Wrap · Standard Black & White · 60# Cream Uncoated · Matte**.
6. **Validator-Befund festhalten:** jede Meldung wörtlich abschreiben oder ohne persönliche Daten screenshotten → an Agent 03.
7. Cover-Bereich → **„Download Template“** → speichern als `local-artifacts/commerce/lulu-cover-template.pdf` → an Agent 03. Die Rückenbreite steht im Template. Nicht schätzen.
8. Projekt speichern, **nicht veröffentlichen**, Zugriff „Privat“.

Danach erstellt Agent 03 das Cover. Du lädst es hoch und prüfst die Vorschau.

## Schritt 2 — Probedruck bestellen (kostenpflichtig, deine Freigabe)

Erst nach hochgeladenem Cover und sauberer Lulu-Vorschau.

| Variante | Druck | Versand DE Mail (13–17 T.) | Versand DE Priority (10–14 T.) |
|---|---|---|---|
| A: Standard B&W | 13,59 EUR | 6,19 EUR | 12,67 EUR |
| B: Premium B&W | 15,75 EUR | 6,19 EUR | 12,67 EUR |
| A + B in einer Sendung | 29,34 EUR | ca. 7,50 EUR (A) | ca. 14,50 EUR (A) |

Lulu-Werte vom 05.12.2026, jeweils zzgl. ggf. USt. „A“ = abgeschätzt aus den Versandpreisen für 1 und 3 Exemplare, nicht exakt abgefragt.

**Empfehlung: A + B in einer Bestellung, Priority**, also ca. 44 EUR plus USt. Nur der direkte Vergleich entscheidet, ob Standard für die Graustufen-Scans auf Creme reicht. Premium kostet pro verkauftem Buch 1,73 EUR bzw. 1,54 USD Erlös.
Für Variante B: im Projekt die Druckqualität auf Premium umstellen, ein zweites Exemplar bestellen und danach wieder auf die gewählte Variante zurückstellen (alternativ das Projekt duplizieren, UI prüfen).

Prüfung des Probedrucks nach `book/physical-proof-checklist.md` (Agent 03), insbesondere die offenen Punkte I-008 (Tafelränder), I-010 (Tafelmaßstab) und Bund/Fußnoten.

## Was nach dem Probedruck passiert

- Mängel → zurück zu Agent 03 (neue Revision, neuer Hash, ggf. neues Template bei geänderter Seitenzahl).
- Abnahme → Preis freigeben → Zugriff „Ausgewählter Zugriff“ → URL an Agent 02 für `sales-config.json`.
