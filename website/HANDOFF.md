# HANDOFF — Agent 01 (Brand & Website)

## V2 — Design- und Conversion-Durchgang (05.12.2026, Claude Fable 5.2, Standard-Thinking)

- Startseite, Produktseite, Landingpage, Katalog, Kopf und Fuß neu gestaltet. Gründe in `design-system.md`, Messwerte in `test-report.md`, Bilder in `screenshots/`.
- Veraltete Aussagen entfernt: Katalog („One title is in preparation“), Bestellseite („No title can be ordered yet“), Steuer-Platzhalter durch die belegte Lulu-Aussage mit Vorbehalt ersetzt, „reduced slightly“ bei den Tafeln durch „about four-fifths of the scale of the text pages“.
- Kaufbutton bleibt gesperrt. Es fehlen `checkout_enabled: true` in `commerce/sales-config.json` (Agent 02) und die Eigentümerfreigabe in `release/approvals.json`. Solange das so ist, kann die Seite nichts verkaufen.
- Neue Bilddateien in `src/assets/edition/` sind Zuschnitte und Verkleinerungen der freigegebenen Bilder (`tools/make_edition_derivatives.py`), dazu Fig. 40 aus Tafel IX, aus der Druckdatei gerendert.
- Beobachtung für Agent 03, nicht behoben: In der Druckdatei zeigen Tafel II und IX am rechten Rand einen grauen Scanstreifen (PDF-Seite 94 bei 300 ppi geprüft). Das wird so gedruckt und ist am Probeexemplar zu prüfen.
- Markenrecherche WIPO/USPTO und EMFAU GmbH Rostock: `brand-decision.md`, Nachtrag.

---

- **Datum / Revision:** 05.12.2026 · r2 (r1 unten unverändert dokumentiert)
- **Status:** NEEDS OWNER DECISION (Website lokal fertig und getestet; Name, Domain, Rechtstexte, Altseite brauchen Eigentümerentscheidungen)
- **Arbeitsbereich:** `website/`, `local-artifacts/website/` · Branch `claude/project-thread-8vj1ll`

## r2 — Produktseite mit echten Buchdaten (05.12.2026, nach externem Audit)

- `book/product-facts.json` r2 (Agent 03) eingebunden: 160 Seiten (als *provisional* markiert, da erst `interior_ready`), die vier `verifiable_interventions` als einzige öffentliche Restaurierungsaussagen. `edition_note` bleibt bewusst intern (Signatur-Entscheidung I-009 offen).
- Produktseite umgebaut: aufgeschlagene Doppelseite aus dem echten Innenteil (digital, ausdrücklich „not a photograph“), Fakten-Chips, Kaufbox direkt darunter, neuer Abschnitt „See the difference“ mit Vorher/Nachher, Vorschau als seitlich scrollbare Leiste auf Mobil, Details (Spezifikationen, Originalausgabe, Kontext, Restaurierung, FAQ) als aufklappbare Abschnitte. Mobile Seitenlänge mit Buchbildern ca. 4.900 px statt 9.700 px.
- **Freigabe-Gate für Buchbilder:** Bilder aus `preview_asset_paths` erscheinen nur im Preview-Build mit Hinweis „Internal preview“, im öffentlichen Build erst bei `preview_assets_approved_for_public: true`. Sie werden nicht ins Repo kopiert. Screenshots im Repo enthalten sie deshalb nicht; interne Screenshots liegen in den Projektdateien `emfau/website/screenshots-internal/`.
- Für die öffentliche Nutzung der Vergleichsbilder fehlen englische Bildbeschriftungen (die Köpfe in den Bildern sind deutsch) → Agent 03 informiert.
- Tests: 21/21 Unit/Build (neu: Bild-Gate, Seitenzahl-Status, Abgleich mit product-facts r2), E2E 44/44 grün.
- Eigentümerentscheidung 05.12.: r2 ist verbindliche Produktionsgrundlage; Signatur und Limitierungsblatt bleiben. Website: Format, Bindung, Papier, Druck und Seitenzahl kommen jetzt direkt aus `book/product-facts.json` (nicht mehr aus eigenem Content). Limitierung überall ausdrücklich nur auf die Ausgabe von 1889 bezogen („This edition is not limited and not numbered“).
- Sobald `book/product-facts.json` r2 in main liegt, nutzt der Build sie ohne Umgebungsvariablen.

## Eingaben

- `README_START.md`, `PUBLISHING_MASTERPLAN.md`, `agents/AGENT_01_BRAND_AND_WEBSITE.md` (vom Gerät des Nutzers gelesen; GitHub-Repo war leer)
- Altes Repo `emfau88/keyofsolomon` (lesend geklont), Live-Seite (im Browser des Nutzers geprüft)
- Agent 02: `commerce/sales-config.json` r1, `print-spec.json` r1, `HANDOFF.md`, `pricing-analysis.md`, `product-metadata.md`, `legal-tax-checklist.md`
- Agent 03: `book/product-facts.json` **noch nicht vorhanden**

## Tatsächlich erledigt

1. Audit der Altseite → `legacy-audit.md`. **P0:** Seite ist live mit aktivem Whop-Checkout, „Available now“ und KI-Mockups (eines mit Cover-Text „The King of the Lemons“). Eigentümer am 05.12. gewarnt.
2. Wettbewerb und Marktfrage → `market-and-positioning.md` (11 Anbieter, Preise mit Quelle).
3. 120 .com-Domains per Verisign RDAP, Verlags-/Firmensuche, TMview (teilweise) → `brand-decision.md`: 10 bewertete Namen, 8 dokumentiert verworfen, 3 Finalisten, Empfehlung Rushlight Editions.
4. Drei visuelle Konzepte mit Signet, Wortmarke, Lockup (SVG, reproduzierbar per Skript), Favicon für den Favoriten.
5. Designsystem inkl. Cover-Richtlinien → `design-system.md`.
6. Statische Website (Node, keine Laufzeitabhängigkeiten): Home, Katalog, Produktseite `/books/key-of-solomon-1889/`, About, Edition Standards, Ordering & Shipping, Contact, 3 Rechtstext-Entwürfe, 404, interne Markenvergleichsseite (nur Preview).
7. Wiederverwendbare Buchdaten (`content/books/*.json`) + Test-Fixture für Titel 2.
8. Zentraler Kauf-Adapter mit 4 Gates (verifizierte Sales-Config, druckfertige Produktdaten, konsistente Revisionen, Eigentümerfreigabe in `release/approvals.json`), Allowlist-Export der öffentlichen Felder.
9. SEO/Technik: Titles, Descriptions, OG, JSON-LD `Book` ohne erfundene Angebote, noindex + robots-Sperre bis Launch, canonical/Sitemap erst mit Domain, `_headers` mit CSP, keine Fremd-Requests, keine Cookies.
10. Tests: 18 Unit/Build-Tests + 44 E2E-Prüfungen mit axe, alle grün → `test-report.md`. Screenshots in `screenshots/`.
11. Hosting-Recherche → `hosting-options.md` (Empfehlung Cloudflare Pages + Cloudflare Registrar, ca. 11–13 €/Jahr).

## Dateien

Siehe Tabelle in `README.md`. Code: `scripts/build.mjs`, `scripts/serve.mjs`, `lib/purchase.mjs`, `lib/public-data.mjs`, `src/templates/*.mjs`, `src/styles/main.css`, `src/js/site.js`, `site.config.json`, `release/approvals.json`.

## Lokaler Preview

```bash
cd website && npm install && npm run preview   # http://localhost:4173/
```
Mit Agent-02-Daten: vorher `commerce/` neben `website/` legen (oder `EMFAU_COMMERCE_DIR` setzen).

## Unbequeme Wahrheiten

1. **Die alte Seite ist ein aktives Risiko**, nicht nur ein altes Design. Sie verkauft heute ein Buch, das es noch nicht gibt.
2. **„Collector’s Edition“ ist mit Lulu-POD nicht haltbar.** Kein Leinen, keine Prägung bei 7×10 (Agent 02). Sammler zahlen 79–110 $ für Handwerk, das wir nicht liefern. Positionierung deshalb: vertrauenswürdige Leseausgabe.
3. **Das einzige echte Alleinstellungsmerkmal ist das öffentliche Restaurierungsprotokoll** plus sichtbare Vorher/Nachher-Belege. Ohne Lieferung von Agent 03 ist die Produktseite inhaltlich halb leer und darf „restored“ nicht behaupten. Ich habe den Marketingtitel deshalb vorläufig auf „The 1889 Archive Edition“ geändert (ohne „Restored“).
4. **Ohne Amazon und ohne Reichweite ist die schönste Seite wertlos.** Traffic-Plan und der von Agent 02 vorgeschlagene editorische Mehrwert (Einleitung, Register) sind wichtiger als weiteres Design.
5. **Repo ist öffentlich.** Damit sind auch Markenrecherche, Wettbewerbsanalyse und diese Notizen öffentlich lesbar. Masterplan verlangt privat.

## Annahmen (nicht bestätigt)

- Rechtsträger-Bezeichnung „Emfau Works“ im Footer und Impressum, Land Deutschland.
- Signatur auf der Titelseite stammt aus dem Vorbesitz der Scanvorlage (lesbar „Hermann Gollancz“).
- Cloudflare-Bedingungen erlauben kommerzielle statische Seiten (vor Vertragsschluss lesen).

## Offene Risiken

- **P0:** Altseite live mit Checkout (Eigentümer).
- **P0:** Repo öffentlich.
- **P1:** Markenrecherche unvollständig (TMview instabil, DPMA nicht abgefragt), rushlightpress.com kürzlich von Dritten registriert.
- **P1:** Rechtstexte nur Entwürfe mit Platzhaltern.
- **P2:** Vorschaubilder stammen aus dem alten Export, nicht aus der verifizierten Restaurierung.

## Entscheidungen für dich

1. Altseite/Whop jetzt abschalten (dein Repo, dein Konto).
2. Markenname wählen (Empfehlung Rushlight Editions) und verbindliche Markenrecherche beauftragen oder selbst in DPMAregister/TMview prüfen.
3. Domain freigeben (z. B. rushlighteditions.com, ca. 11 $/Jahr) — ich registriere nichts.
4. Repo auf privat stellen.
5. Kontakt-E-Mail festlegen (öffentliche Geschäftsadresse; Impressumsdaten trägst du selbst ein).

## Übergabe an andere Agenten

- **Agent 03:** Bitte `book/product-facts.json` mit `revision`, `page_count`, `status` und `preview_asset_paths` für 3–6 freigegebene Vorschauseiten, idealerweise 2 Vorher/Nachher-Ausschnitte einer Tafel (WebP, ca. 1100×1600). Außerdem eine kurze, belegbare Liste der Eingriffe für `restoration.verifiedClaims`. Cover-Richtlinien stehen in `website/design-system.md`. Hinweis: Die Titelseite des Scans trägt eine Vorbesitzer-Signatur; bitte bewusst entscheiden.
- **Agent 02:** Die Website zeigt Versand „ab“ aus `shipping_examples` (Mail, US/DE/GB) mit Datum und Hinweis „final at checkout“, sonst nur Allowlist-Felder. Bitte `product_facts_revision` setzen, sobald Agent 03 liefert, und Imprint-Name nach Markenentscheidung in die Lulu-Metadaten übernehmen.

## Nächste konkrete Arbeit

1. Nach Markenentscheidung: `site.config.json` umstellen, ggf. Konzept 2/3 ausarbeiten.
2. Nach `product-facts.json`: Seitenzahl, Vorschau, Restaurierungsbelege einbauen; Build zeigt Revisionskonflikte an.
3. Nach Probedruck: echte Fotos, OG-Bild 1200×630.
4. Nach Launch-Freigabe: Domain/Hosting-Setup, `launchReady`, Kauf-CTA über `approvals.json`, Test bis zur Lulu-Seite ohne Kauf.

## r3: Slots für Produktfotos (05.12.)
- `content/photos/key-of-solomon-1889.json` enthält 7 leere Slots (hero, gallery, og). Vorgaben und Einbau stehen in `photo-brief.md`.
- `lib/photos.mjs` prüft jeden Slot: Datei vorhanden, alt und caption gesetzt, Freigabe mit Freigebendem, Datum und gedruckter Revision. Die Bildgröße liest das Modul aus dem Dateikopf.
- Freigegebene Fotos ersetzen das digitale Hauptbild auf der Produktseite, der Startseite und im Katalog. Dazu kommen der Abschnitt "The printed book", og:image und das image-Feld im JSON-LD. Nicht freigegebene Fotos erscheinen nur im Preview-Build, mit Hinweis.
- Kaufsperre unverändert. 28 Unit-Tests (7 neue) und 44 E2E-Prüfungen sind grün.

## r4: Markteinführung (05.12.2026 abends)
**Marke:** Konzept `emfau` ("Emfau Editions") ist aktiv. Rushlight ist zurückgestellt. Der Name ist über `site.config.json → brand.*` austauschbar (auch `brand.sub`, also Editions oder Press). Prüfergebnisse stehen in `brand-decision.md`.

**Buchdaten:** Die Website liest den Live-Status `published_lulu_bookstore` aus product-facts (r2.2-live).
- Druck "Premium black and white", Papier, Bindung mit Finish und Seitenzahl gelten als "confirmed". Das heißt bestätigte Druckspezifikation, nicht bestandene physische Prüfung.
- Steht das Buch bei Lulu, aber ohne freigegebenen Link, zeigt die Seite "Printed to order · ordering link to follow" und einen gesperrten Button "Order link coming soon".
- Preise erscheinen in allen Währungen aus sales-config (USD, EUR, GBP, AUD, CAD). Öffentlich erst, wenn Agent 02 `status: verified` setzt.

**Cover:** Die digitale Cover-Vorderseite (Agent 03, sha 8aef4c36) ist das Produktbild auf Produktseite, Startseite, Katalog und Landingpage, gekennzeichnet als "shown digitally, not a photograph". Das og:image (1200 × 630, ohne Markenname) wird mit `npm run cover-assets <cover-preview-front.png>` erzeugt. Echte Fotos ersetzen das Cover automatisch nach Freigabe (siehe photo-brief.md).

**Kampagnen-Landingpage:** `/go/key-of-solomon-1889/`
- Ein Produkt, eine Aktion, keine Hauptnavigation.
- Immer noindex, nicht in der Sitemap.
- Die Rechtslinks im Footer bleiben.

**Kaufbutton freischalten** (wenn der Lulu-Link geprüft ist):
1. Agent 02 setzt in `commerce/sales-config.json`:
   - `status: verified`
   - `checkout_enabled: true`
   - `lulu_product_url` (https://www.lulu.com/…)
   - `product_facts_revision` gleich der Revision in product-facts
2. Du trägst in `website/release/approvals.json` ein:
   - `purchase_link_approved: true`
   - `approved_by`
   - `approved_at`
   - beide Revisionen
3. Build: Das Log zeigt `purchase ENABLED`. JSON-LD bekommt dann `offers`.

**Hosting, SEO, Tracking:**
- `cloudflare-setup.md` und `wrangler.toml` sind vorbereitet, nichts ist deployt.
- Impressumsdaten kommen aus `EMFAU_IMPRINT_JSON`, die Kontaktadresse aus `EMFAU_CONTACT_EMAIL`, beides Umgebungsvariablen und nie im Repo.
- Tracking-Adapter für Umami und Cloudflare sind eingebaut, aber aus (siehe analytics-plan.md).
- og:image:alt ist gesetzt. JSON-LD enthält image und numberOfPages.

**Ehrlichkeit:**
- Die Seite "Edition standards" versprach "kein Verkauf vor geprüftem Probedruck". Das ist durch den Verkaufsstart überholt und jetzt umformuliert zu "Checked in print": Wir prüfen gedruckte Exemplare und korrigieren Fehler öffentlich.
- Ein Test verbietet Aussagen über eine bestandene physische Prüfung und PDFs im Build.

**Tests:** 35 Unit-Tests und 48 E2E-Prüfungen (12 Routen × 4 Breiten) sind grün.

## r5: Freigaben des Eigentümers umgesetzt (05.12.2026, spät)
- Marke **Emfau Editions** mit dem Claim "Preserving the past. Publishing for the present." Die Markenprüfung ist noch nicht abgeschlossen (brand-decision.md).
- Innenteil- und Vorher-Nachher-Bilder sind vom Eigentümer freigegeben (release/approvals.json, `preview_images_*`) und liegen unter `src/assets/edition/`. Erzeugt werden sie mit `scripts/make_compare_assets.py`. Jedes Bild hat eine Quellen- und Rechtsangabe (Wellcome Collection, b24884431, Public Domain Mark). Bilder der Ausgabe sind als digitale Darstellung gekennzeichnet. Bewusst kein Tafel-Vergleich, weil die Tafeln 19 % kleiner gedruckt sind und eine Gegenüberstellung bei der Größe täuschen würde.
- Die Tafel-Formulierung kommt aus `product-facts.approved_marketing_plate_claim`, sonst gilt der Inhaltstext.
- ISBN, Finish und Herstellung kommen aus product-facts und sind dort bestätigt.
- "Checked in print" heißt jetzt "Our print quality process" und beschreibt nur den Prozess, keine bestandene Prüfung.
- Neuer Abschnitt "Publisher and product safety" (GPSR) auf der Produktseite und auf der Terms-Seite. Die Adresse kommt aus den Umgebungsvariablen.
- `launch-checklist.md` listet Blocker, Entscheidungen, die Abschaltung der Whop-Altseite und die rechtlichen Restpunkte.
- main mit PR 11–13 ist eingemergt. Bei public-data.mjs gilt die Website-Version, sie ist eine Obermenge von PR 13.
- Tests: 36 Unit-Tests und 48 E2E-Prüfungen sind grün.
