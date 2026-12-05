# Projektstatus Emfau Publishing

Stand: 05.12.2026, 22:50 Uhr (MEZ). **Phase: Markteinführung.** Die Produktion ist pausiert.

## Kurzfassung

- **Das Buch ist live:** Lulu Bookstore, General Access, Projekt-ID `je456k7`. Der öffentliche Produktlink ist noch **nicht** ermittelt und getestet. Die Projekt-ID ist kein bestätigter Verkaufslink.
- **Verkaufsstart vor dem Probeexemplar ist eine bewusste Eigentümerentscheidung (05.12.2026).** Eine physische Qualitätskontrolle hat **nicht** stattgefunden, und nirgends darf das Gegenteil behauptet werden.
- **Druckqualität: Premium B&W** statt Standard (Eigentümerentscheidung).
- Prioritäten: (1) physisches Probeexemplar und dokumentierte QK, (2) Verlagsmarke, Domain, Website, (3) Kundengewinnung vorbereiten.

## Bestätigte Produktdaten (Eigentümer, 05.12.2026)

| Feld | Wert |
|---|---|
| Titel / Untertitel | The Key of Solomon the King / Clavicula Salomonis |
| Edition | Restaurierte Faksimile-Ausgabe der Erstausgabe von 1889 (moderne Ausgabe nicht limitiert, nicht nummeriert) |
| Übersetzer/Herausgeber | S. Liddell MacGregor Mathers |
| Sprache, Umfang | Englisch, 160 Seiten |
| Ausstattung | Executive 7 × 10 in, Hardcover Case Wrap, 60# Cream Uncoated, **Premium B&W**, Matte (Lulu-Paket `0700X1000.BW.PRE.CW.060UC444.MXX`) |
| Rechte / ISBN | No Known Copyright (Public Domain) / keine |
| Verlagsangabe in Buch und auf Cover | Emfau Works |
| BISAC | Body, Mind & Spirit / Magick Studies · Occultism · Mysticism |
| Audience / Explicit | General/Trade, Adult / No (Eigentümerentscheidung, Abgleich mit Lulu-Richtlinien offen) |
| Vertrieb | Lulu Bookstore an, General Access an, Lulu Direct vorgemerkt (kein Shop verbunden), Global Distribution aus |

## Preise und Erlöse (von Lulu bestätigt, Premium B&W)

| Währung | Preis | Druck | Erlös (vor Steuern, Werbung, weiteren Gebühren) |
|---|---:|---:|---:|
| USD | 39,95 | 19,06 | 16,71 |
| EUR | 34,95 | 15,75 | 15,36 |
| GBP | 29,99 | 15,83 | 11,33 |
| CAD | 54,95 | 27,55 | 21,92 |
| AUD | 59,95 | 31,94 | 22,41 |

Hochgeladen: Innenteil `bdaa496f…b0d43c` und Cover `8aef4c36…1efb7c` (Paket `emfau/lulu-upload-r2.2/` in den Projektdateien). Lulu hat daraus `je456k7_DRAFT_print_interior.pdf` und `je456k7_DRAFT_print_cover.pdf` erzeugt und dabei Bilder auf 300 PPI reduziert. Seitenzahl und Geometrie bleiben erhalten (externe Prüfung).

## Abgleich mit `main` (Stand `cd1b201`): veraltet, wird von den Agenten nachgezogen

| Datei | Steht dort | Richtig ist |
|---|---|---|
| `commerce/sales-config.json` | Paket `…BW.STD…`, Std vs. Premium offen, Status nicht live | Premium, live, Preise/Erlöse laut Tabelle (Agent 02) |
| `commerce/print-spec.json`, `cost-model.csv`, `pricing-analysis.md` | Standard als Basis | Premium als Basis (Agent 02) |
| `book/product-facts.json` | `ink`: Std/Premium offen | Premium (Agent 03) |
| Website (liest `product-facts.json`) | Druckart offen, Kauf gesperrt | Druckart Premium; Kauflink erst nach Verifizierung und Deiner Freigabe (Agent 01) |
| Website / `brand-decision.md` | Arbeitstitel Rushlight Editions | **zurückgestellt** (mögliche Verwechslung mit Rushlight Press); Kandidaten Emfau Editions, Emfau Press, Emfau Publishing (Agent 01) |

## Risiken, die ich nicht kleinreden will

1. **Verkauf ohne Probeexemplar.** Ist am Druck etwas falsch (Graustufen auf Creme, Tafelränder, Cover-Gold als Ocker, Rücken), betrifft es jede bis dahin verkaufte Kopie. Das Probeexemplar sollte heute bestellt werden, falls noch nicht geschehen. Bis zur Abnahme sollte keine Werbung laufen.
2. **Inhaltskennzeichnung „Explicit: No“** bei historischen Passagen über Tieropfer. Stuft Lulu das anders ein, droht eine Sperrung des Listings. Agent 02 prüft die Richtlinie.
3. **Keine Steuerformulare bei Lulu.** Ob Lulu deshalb Auszahlungen zurückhält oder Quellensteuer einbehält, ist ungeprüft. Agent 02 klärt das anhand der Lulu-Primärquellen, Du entscheidest mit Steuerberater.
4. **Altseite** emfau88.github.io/keyofsolomon mit Whop-Checkout: zuletzt am Vormittag des 05.12. live gesehen. Zwei Verkaufsstellen mit unterschiedlichen Versprechen sind ein Rechts- und Vertrauensrisiko.
5. **Verlagsname im Buch** ist „Emfau Works“. Wird die Marke später „Emfau Editions“, passen Buch und Website nicht zusammen. Das ist hinnehmbar, sollte aber bewusst entschieden werden.

## Zuständigkeiten (laut Eigentümer, 05.12.2026)

| Bereich | Aufgaben |
|---|---|
| 02 Commerce | Produkt- und Wirtschaftlichkeitsdaten auf Premium/Live, Produktlink verifizieren, echte Kundenpreise inkl. Versand und Steuern prüfen, Steuer-, Rechts- und Plattformfragen (inkl. 2. und 3. oben), einfaches Verkaufsreporting |
| 01 Website & Marke | Namen und Domains prüfen (Emfau Editions/Press/Publishing, emfaueditions.com), bestätigte Buchdaten, Coverbilder und später den Kauflink einbinden, verkaufsorientierte englische Website, Cloudflare-Hosting vorbereiten, SEO, Social-Vorschauen, datenschutzgerechte Messung, Kampagnen-Landingpage. PR 7 (Foto-Slots) ist weiter offen und nicht freigegeben. |
| 03 Buch | Nur noch: Druckdateien und Produktionsnachweise sichern, Prüfliste für das physische Exemplar (`book/physical-proof-checklist.md` existiert, ggf. um Premium und Lulu-300-PPI ergänzen), `product-facts.json` auf Premium. |

## Deine Entscheidungen

1. Probeexemplar bestellen (falls noch nicht geschehen) und bis zur Abnahme keine Werbung schalten.
2. Verlagsmarke wählen, nachdem Agent 01 Namen und Domain geprüft hat. Keine Registrierung ohne Dich.
3. Altseite und Whop-Produkt abschalten.
4. Kennzeichnung „Explicit: No“ nach der Prüfung durch Agent 02 bestätigen oder ändern.
5. Steuerformular bei Lulu nach der Klärung durch Agent 02 und mit Steuerberater.
6. Website-Veröffentlichung und Kauflink: erst nach verifiziertem Link und Deiner ausdrücklichen Freigabe.

## Verbindliche Einschränkungen

Keine weiteren Bücher. Keine unnötigen Agentenläufe. Kein eigener Checkout (kein Shopify, kein WooCommerce). Keine Domainregistrierung, keine Website-Veröffentlichung und keine Werbeausgaben ohne Freigabe. Keine Behauptung einer bestandenen physischen QK. Keine vollständigen Druck-PDFs öffentlich über die Website. Keine persönlichen Steuer-, Adress-, Zahlungs- oder Zugangsdaten im Repository. Änderungen kontrolliert per PR in `main`.

## Git-Stand

**`main` ist die verbindliche Entwicklungsgrundlage** (GitHub-Standard-Branch steht weiter auf `claude/project-thread-2ftqib`, Umstellung gescheitert und zurückgestellt).

| PR | Inhalt | Status |
|---|---|---|
| #1, #6, #9 | Integration und Status | gemergt |
| #4, #8 | Buch r2.2, Cover und Cover-Werkzeug | gemergt |
| #3, #5 | Commerce r2/r3 | gemergt |
| #2 | Website r2 | gemergt |
| #7 | Website: Foto-Slots | offen, nicht freigegeben |

Letzte Integrationstests auf `main` (`3ca08ae`): Buch 12/12, Website 21/21 plus E2E 44/44. Kein Branch gelöscht, kein Force-Push. Neue PRs der Agenten integriere ich nach grünen Tests.
