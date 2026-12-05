# Lulu Publishing Playbook (Ist-Prozess, Titel 1)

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

## 2. Projekt anlegen und veröffentlichen (Eigentümer, ca. 30 Min.)

1. lulu.com → **Create** → **Print Book** → Ziel **Lulu Bookstore** (nicht Global Distribution: bei Public Domain unzulässig).
2. **Details:** Titel, Untertitel, Sprache, Kategorie und BISAC (Titel 1: Body, Mind & Spirit / Magick Studies, Occultism, Mysticism). Audience General/Trade. Explicit Content nach Inhalt (Titel 1: No).
3. **Copyright:** „No Known Copyright (Public Domain)“, **keine ISBN**. Mitwirkende: **jede Person nur einmal**, mit der Hauptrolle. Titel 1 hatte Mathers doppelt (Übersetzer und Herausgeber); das ergab einen doppelten Namen auf der Seite und im URL-Slug.
4. **Design:** Innenteil hochladen → Format, Bindung, Papier, Druckqualität exakt wie `print-spec.json`. Lulu komprimiert beim Upload und reduziert Bilder auf 300 PPI; das ist normal, aber die gedruckte Datei ist dann nicht bitgleich mit unserer.
5. Cover hochladen → Vorschau prüfen (Rücken, Umschlag, Gelenk).
6. **Promotional Info:** Beschreibung aus `product-metadata.md`, nur freigegebene Formulierungen. Kein HTML (Lulu-FAQ).
7. **Pricing & Payees:** Listenpreise je Währung, Zahlungsempfänger (Titel 1: PayPal 100 %). Lulu zeigt Druck und Erlös je Währung → in `sales-config.json` übernehmen.
8. **Access:** **General Access** = öffentlich im Bookstore auffindbar, Kauf möglich innerhalb von Minuten (Lulu-FAQ). „Private“ = unsichtbar.
9. **Publish.** Danach öffentlichen Link über die Lulu-Suche finden, aufrufen und in `sales-config.json` eintragen (Agent 02 verifiziert).

## 3. Exemplar und Qualitätskontrolle

- Über die Projektverwaltung zum Herstellungspreis bestellen (Titel 1: funktioniert, bestellt am 05.12.2026, ca. 15 Tage Lieferzeit).
- Abnahme nach `book/physical-proof-checklist.md`. **Ideal: Proof vor General Access.** Titel 1 wurde bewusst vorher veröffentlicht (Eigentümerentscheidung). Ohne dokumentierte Abnahme: keine Werbung, keine Aussagen zu geprüfter Druckqualität.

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

Quellen (Abruf 05.12.2026): [Project Overview Page](https://help.lulu.com/en/support/solutions/articles/64000256834-project-overview-page), [Publishing FAQ](https://help.lulu.com/en/support/solutions/articles/64000255480-publishing-faq), [Sales Tax and VAT](https://help.lulu.com/en/support/solutions/articles/64000255321-sales-tax-and-vat).

## 5. Nach dem Launch (laufend)

- Monatlich: `sales-reporting.md`.
- Erste EU-Abrechnung: prüfen, ob Lulu die USt vor der 80/20-Rechnung abzieht (`launch-live.md` §3).
- Steuer und Recht bleiben **offen bis zur Klärung** (`legal-tax-checklist.md`): Einordnung der Lulu-Erlöse (Leistungsempfänger oder Kommissionär), § 19 UStG, GPSR-Herstellerangaben, Pflichtexemplar (DNB), Impressum sobald die eigene Website verlinkt. Keine dieser Fragen ist durch die Veröffentlichung erledigt.
