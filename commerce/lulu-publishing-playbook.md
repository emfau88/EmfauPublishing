# Lulu Publishing Playbook (Ist-Prozess, Titel 1)

**Verbindlicher Standard ab Titel 2:** privater Probedruck und dokumentierte Abnahme **vor** der öffentlichen Verkaufsfreigabe (Abschnitt 3).

Stand 05.12.2026. So wurde „The Key of Solomon the King“ tatsächlich veröffentlicht, und so wiederholen wir es für Folgetitel. Gilt für **Lulu Bookstore, ohne ISBN, Public Domain**. Zugangs-, Steuer- und Zahlungsdaten gibt nur der Eigentümer ein; nichts davon gehört ins Repo.

## 1. Voraussetzungen (Gates)

| Gate | Nachweis | Verantwortlich |
|---|---|---|
| Rechte | Text Public Domain, Scan-Lizenz dokumentiert (`source-register.md`) | Agent 03 / 02 |
| Innenteil | Finale PDF, SHA-256 in `book/product-facts.json` | Agent 03 |
| Cover | Nach Lulus Template für die exakte Seitenzahl gebaut, SHA-256 dokumentiert | Agent 03 |
| Druckspezifikation | `commerce/print-spec.json` (Paket-ID, Kosten) | Agent 02 |
| Preis und Erlös | `commerce/sales-config.json`, `cost-model.csv` | Agent 02, Freigabe Eigentümer |
| Listing-Texte | Keine unbelegten Claims (`product-metadata.md`, Liste verbotener Claims) | Agent 02 / 01 |

## 2. Projekt anlegen: Reihenfolge des Lulu-Assistenten (Eigentümer, ca. 30 Min.)

Die Reihenfolge entspricht dem Lulu-Hilfeartikel „Publishing a Print Book for Global Distribution“ (Abruf 05.12.2026) und dem tatsächlichen Ablauf bei Titel 1. Für den Bookstore ohne ISBN entfallen die Retail-Schritte.

1. **Start:** Product type Print Book, Goal **Publish Your Book**. Projekttitel, Sprache, optional die Lulu-Bookstore-Kategorie.
2. **Copyright:** Titel und Untertitel exakt wie auf Cover und Titelseite. Edition optional. Mitwirkende: **jede Person nur einmal**, mit der Hauptrolle. Titel 1 hatte Mathers doppelt (Übersetzer und Herausgeber); das ergab einen doppelten Namen auf der Seite und im URL-Slug. Copyright-Typ „No Known Copyright (Public Domain)“, **keine ISBN** (ohne ISBN nur Lulu Bookstore möglich, was bei Public Domain ohnehin gilt).
3. **Design:** Innenteil-PDF hochladen. Unter „Book Specifications“ Format, Druckfarbe/Druckqualität, Papier, Bindung und Cover-Finish exakt wie in `print-spec.json`. Danach eigenes Cover hochladen und die Vorschau prüfen (Rücken, Umschlag, Gelenk). Lulu komprimiert beim Upload und reduziert Bilder auf 300 PPI. Das ist normal, aber die gedruckte Datei ist dann nicht bitgleich mit unserer.
4. **Details:** Beschreibung (mindestens 50 Zeichen, kein HTML) aus `product-metadata.md`, nur freigegebene Formulierungen. Bookstore-Kategorie, 1–3 BISAC-Kategorien (Titel 1: Body, Mind & Spirit / Magick Studies, Occultism, Mysticism), Keywords, Audience (General/Trade), Explicit Content (Titel 1: No).
5. **Pricing and Payees:** Listenpreise je Währung, Zahlungsempfänger (Titel 1: PayPal 100 %). Lulu zeigt Druckkosten und Erlös je Währung. Diese Werte in `sales-config.json` übernehmen.
6. **Review:** Alle Abschnitte prüfen und per **Revise** korrigieren. Bookstore-Zugriff wählen: **General** (öffentlich, in Minuten kaufbar), **Select** (nur per Link) oder **Private** (unsichtbar). **Standard ab Titel 2: Private.** Dann veröffentlichen.

## 3. Privater Probedruck vor Verkaufsfreigabe: verbindlicher Standard ab Titel 2

Eigentümerentscheidung vom 05.12.2026.

1. Nach Schritt 6 mit Zugriff **Private** über die Projektverwaltung ein Exemplar zum Herstellungspreis bestellen. Bei Titel 1 hat das funktioniert, die Lieferzeit liegt bei ca. 15 Tagen.
2. Abnahme nach `book/physical-proof-checklist.md`. Das Ergebnis mit Datum im Buch-HANDOFF dokumentieren.
3. Nur bei bestandener Abnahme: **Revise → Review → Zugriff General → Publish**. Erst dann darf die Website verlinken, darf geworben werden, und Agent 02 trägt die URL ein.
4. Bei Mängeln: neue Datei-Revision (Agent 03), neuer Hash, **neuer Probedruck**. Änderungen an Innenteil oder Cover erfordern laut Lulu einen neuen Proof.

Titel 1 ist die bewusste Ausnahme: zuerst veröffentlicht, Exemplar danach bestellt (Eigentümerentscheidung). Solange die Abnahme fehlt, gilt: keine Werbung und keine Aussagen über geprüfte Druckqualität.

## 4. Ein veröffentlichtes Projekt ändern

1. lulu.com → Konto → **My Projects** (Meine Projekte) → Projekttitel anklicken → **Project Overview**.
2. Oben **Revise** klicken. Das startet eine Revision.
3. Je nach Änderung:
   - Mitwirkende: Abschnitt **Copyright Information** → **Add Copyright Info** (Copyright-Schritt). Doppelten Eintrag entfernen (Mülleimer/„Remove“ neben dem Namen), die richtige Rolle stehen lassen.
   - Beschreibung: **Promotional Information** → **Add Promotional Info** (Details-Schritt).
   - Preis: **Revise Pricing**.
4. Zum Schritt **Review** gehen und erneut **Publish** klicken. Erst dann wird die Änderung wirksam. Bis dahin bleibt die alte Fassung live (Lulu: Druckdateien werden „only updated when a revision is completed“).
5. Danach Produktseite neu laden und prüfen. Ändert sich der Slug, Agent 02 Bescheid geben (URL in `sales-config.json`, Revision hochzählen, Website-Freigabe ist an die Revision gebunden).

Nicht verifiziert: ob Lulu bei reinen Metadaten-Änderungen das Listing kurz offline nimmt oder erneut prüft. Für den Bookstore gibt die FAQ „in a matter of minutes“ an. Wer die Schaltfläche nicht findet: Lulu-Support („Submit a new ticket“), Projekt-ID nennen.

Quellen (Abruf 05.12.2026): [Publishing a Print Book (Wizard-Schritte)](https://help.lulu.com/en/support/solutions/articles/64000255597-publishing-a-print-book-for-global-distribution), [Project Overview Page](https://help.lulu.com/en/support/solutions/articles/64000256834-project-overview-page), [Publishing FAQ](https://help.lulu.com/en/support/solutions/articles/64000255480-publishing-faq), [Sales Tax and VAT](https://help.lulu.com/en/support/solutions/articles/64000255321-sales-tax-and-vat).

## 5. Nach dem Launch (laufend)

- Monatlich: `sales-reporting.md`.
- Erste EU-Abrechnung: prüfen, ob Lulu die USt vor der 80/20-Rechnung abzieht (`launch-live.md` §3).
- Steuer und Recht bleiben **offen bis zur Klärung** (`legal-tax-checklist.md`): Einordnung der Lulu-Erlöse (Leistungsempfänger oder Kommissionär), § 19 UStG, GPSR-Herstellerangaben, Pflichtexemplar (DNB), Impressum sobald die eigene Website verlinkt. Keine dieser Fragen ist durch die Veröffentlichung erledigt.
