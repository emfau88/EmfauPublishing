# Lulu-Einrichtung — Schritt-für-Schritt für den Eigentümer

Stand 05.12.2026 · Schrittnamen laut Lulu-Hilfeartikel „Wie man ein gedrucktes Buch erstellt“ (zuletzt geändert 09.10.2026). Agent 02 hatte **keinen** Kontozugriff; Bezeichnungen können im echten Interface leicht abweichen. Wo eine Bezeichnung nicht belegt ist, steht „(UI prüfen)“.

**Grundregeln:** Zugangsdaten, Steuer-ID, Adresse und PayPal-Daten gibst nur du direkt bei Lulu ein. Nichts davon in Repo, Chat oder Dateien. Nichts veröffentlichen, bevor G3 (Probedruck abgenommen) und G4 (Launch-Freigabe) erreicht sind.

## Phase A — jetzt möglich (kein Geld, keine Veröffentlichung)

1. **Konto:** Bei lulu.com anmelden oder registrieren. Kontoinhaber = Emfau Works bzw. du als Einzelunternehmer. 2-Faktor-Anmeldung aktivieren, falls angeboten (UI prüfen).
2. **Kontowährung/Land prüfen.** Lulu zeigte uns in Deutschland EUR. Die Auszahlung per PayPal ist in EUR möglich (F).
3. **Steuer-Test ohne Kauf (offener Punkt klären):** Ein beliebiges öffentliches Buch im Lulu Bookstore in den Warenkorb legen, Lieferland Deutschland, bis zur Übersicht vor der Zahlung gehen und notieren bzw. ohne persönliche Daten screenshotten: Wird die USt **zusätzlich** zum Listenpreis ausgewiesen oder ist sie enthalten? Wird auf den Versand USt berechnet? **Nicht bezahlen.** Ergebnis an Agent 02 → `pricing-analysis.md` wird finalisiert.

## Phase B — Entwurfsprojekt anlegen (sobald Agent 03 `interior-print-ready.pdf` liefert)

4. **Erstellen → Produkttyp „Gedrucktes Buch“.**
5. **Veröffentlichungsziel:** „Veröffentlichung Ihres Buches (Verkauf im Handel)“ → **Einzelhandelsoption „Lulu-Buchshop“**. *Nicht* „Weltweiter Vertrieb“ (für Public Domain unzulässig, und diese Hardcover-Variante ist ohnehin nicht distributionsfähig) und *nicht* „Lulu Direct“ (Phase 1 ohne eigenen Shop).
   - Für den reinen Probedruck vor der Freigabe genügt auch „Druckexemplare für den Eigenbedarf“. Empfehlung trotzdem: gleich als Buchshop-Projekt anlegen und bis G4 auf **„Privater Zugriff“** lassen, damit Metadaten nicht doppelt gepflegt werden.
6. **Buchdetails:** Titel, Sprache **English**, Kategorie (Vorschläge in `product-metadata.md`).
7. **Copyright-Informationen:**
   - Titel/Untertitel/Ausgabe/Mitwirkende exakt aus `product-metadata.md`.
   - **Copyright-Lizenz:** Option für gemeinfreie Werke wählen („Public Domain“, UI prüfen). Nicht „All rights reserved“ für den historischen Text wählen.
   - **ISBN:** keine. Der Buchshop braucht keine ISBN, eine kostenlose Lulu-ISBN gibt es für Buchshop-only nicht (F, ISBN-FAQ). Ohne Lulu-ISBN laufen Erlöse als „Other Revenue“ ohne US-Quellensteuer (F, Creator Revenue Guide). Eigene ISBN erst, wenn ein Handelskanal sie erfordert.
   - **Imprint/Verlag:** Hier steht der vom Eigentümer freigegebene Verlagsname (Agent 01, `website/brand-decision.md`). Bis dahin „Emfau Works“ als Platzhalter **nicht veröffentlichen**.
8. **Gestalten Sie Ihr Buch:**
   - Innenteil-PDF hochladen.
   - Spezifikation exakt wie `print-spec.json`: Executive 7 x 10 in · Hardcover Case Wrap · Standard Black & White (oder Premium nach Entscheidung) · 60# Cream Uncoated · Matte.
   - Lulus Dateiprüfung abwarten; **jede Warnung wörtlich notieren** (Screenshot ohne persönliche Daten) → Agent 03.
   - Cover-Bereich → **„Download Template“** → Datei speichern als `local-artifacts/commerce/lulu-cover-template.pdf` (wird nicht versioniert) → Agent 03 erstellt das Cover darauf.
   - Danach Cover-PDF hochladen, Vorschau prüfen: Rücken mittig, nichts Wichtiges im 0,75-in-Wrap/Gelenkbereich.
9. **Projektdetails:** Beschreibung, Schlagwörter, Kategorien, Zielgruppe aus `product-metadata.md`. Hinweis: Im Buchshop gibt es keine Buchvorschau (F) – die Leseprobe muss auf der eigenen Website stehen.
10. **Preisgestaltung und Zahlungsempfänger:**
    - Listenpreise **manuell je Währung** setzen: 39,95 USD · 34,95 EUR · 29,99 GBP (Empfehlung; CAD/AUD optional, sonst Lulu-Umrechnung).
    - Zahlungsempfänger: PayPal (EUR) – Daten **selbst** eingeben.
    - Steuerformular: Für Buchshop-only meldet Lulu laut Hilfe keine Honorare an den IRS. Ein W-8BEN ist laut Lulu optional, um Quellensteuer zu vermeiden. Empfehlung: Mit Steuerberater klären, ob du es trotzdem einreichst (siehe `legal-tax-checklist.md`, Punkt US-Steuer). Keine Steuerdaten in Projektdateien.
11. **Endgültige Überprüfung:** NICHT „Bestätigen und veröffentlichen“, solange G3/G4 offen sind. Stattdessen Projekt speichern.

## Phase C — Probedruck (G3, kostet Geld → deine Freigabe)

12. Aus dem Projekt als Autor zum Druckpreis bestellen (Autorenrabatt automatisch, F). Kosten: Std B&W 13,74 EUR + Versand DE ab 6,19 EUR (13–17 Tage) bzw. 12,67 EUR Priority (10–14 Tage), jeweils zzgl. ggf. USt.
13. Empfehlung: **zwei Proofs in einer Bestellung** (Std B&W und Premium B&W als zwei Projekte bzw. nach Spezifikationswechsel), dann direkter Vergleich von Graustufen, Tafeln und hebräischen Zeichen. Checkliste: `book/physical-proof-checklist.md` (Agent 03).

## Phase D — Launch (G4, nur nach deiner ausdrücklichen Freigabe)

14. Zugriff auf **„Ausgewählter Zugriff“** stellen (kaufbar nur über direkte URL, nicht in der Lulu-Suche – gut für einen Soft Launch über die eigene Website) oder **„Öffentlicher Zugriff“** (auffindbar im Buchshop).
15. Produkt-URL kopieren → Agent 02 trägt sie in `sales-config.json` ein (neue Revision), Agent 01 testet den Link. `checkout_enabled` bleibt false, bis du die Verlinkung freigibst.
16. Monatlich: Lulu „Sales & Payments“ bzw. Verkaufsbericht als PDF/CSV exportieren und für die Buchhaltung ablegen (lokal, nicht im Repo).

## Was du konkret tun musst (Kurzliste)

- [ ] Repo `emfau88/EmfauPublishing` auf **privat** stellen (aktuell öffentlich).
- [ ] Lulu-Konto anlegen/prüfen, 2FA.
- [ ] Steuer-Test im Warenkorb (Schritt 3) und Ergebnis melden.
- [ ] Verlagsnamen freigeben (Agent 01).
- [ ] Steuerliche Punkte mit Finanzamt/Steuerberater (Checkliste).
- [ ] Projekt anlegen, Innenteil hochladen, Cover-Template speichern (sobald Agent 03 liefert).
- [ ] Probedruck(e) freigeben und bestellen.
- [ ] Launch-Freigabe.
