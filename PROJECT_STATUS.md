# Projektstatus Emfau Publishing

Stand: 13.12.2026. **Phase: Markteinführung.** Die Produktion ist abgeschlossen und pausiert. Seit dem 06.12.2026 arbeitet ein einzelner Agent (Claude Code) am Repository; die früheren Agenten 01 bis 03 sind abgelöst.

## Kurzfassung

- **Das Buch ist live:** Lulu Bookstore, General Access, Projekt-ID `je456k7`, Premium B&W. Das Listing ist seit dem 06.12.2026 korrigiert (Lulu-Version 4): Mathers steht nur noch als „Translated by“, die Tafel-Aussage in der freigegebenen Formulierung. Der neue Produktlink ist geprüft und steht in `commerce/sales-config.json` (r3.3). Die alte Adresse mit doppeltem Namen lud am 06.12. noch mit altem Text.
- **Probeexemplar bestellt** (05.12.2026, Lulu-Projektverwaltung, zum Herstellungspreis). **Die physische Qualitätskontrolle steht aus.** Verkaufsstart davor ist eine bewusste Eigentümerentscheidung. Bis zur dokumentierten Abnahme gibt es keine bezahlte Werbung und keine Behauptung einer bestandenen QK.
- **Verlagsmarke:** **Emfau Editions. Entscheidung des Eigentümers vom 13.12.2026: Der Name bleibt.** Es besteht keine Verbindung zur EMFAU GmbH Rostock (Textildruck); Emfau Works ist ein Einzelunternehmen mit Schwerpunkt Softwareentwicklung. Registersuchen nach „Emfau“ ohne Treffer (DPMA, EUIPO, WIPO, USPTO, Stand 05.12.2026). Eine anwaltliche Prüfung gab es nicht, die Marke ist deshalb weiterhin **nicht** als rechtlich sicher zu bezeichnen. Vorsichtsregeln: keine Textilien und kein Merchandise unter dem Namen, keine Markenanmeldung „Emfau“ ohne anwaltliche Einschätzung. Einzelheiten: `website/brand-decision.md`. Claim: „Preserving the past. Publishing for the present.“ Domains: emfaueditions.com (Haupt), emfau.com (optional). Keine Registrierung ohne Freigabe. Rechtlicher Träger bleibt Emfau Works, im gedruckten Buch steht Emfau Works. Rushlight ist verworfen.
- **Tafel-Aussage im Marketing (verbindlich bis zur Plate-I-Prüfung):** „Historical plates, pentacles and illustrations reproduced from the original 1889 edition.“ Alle 15 Tafeln sind vorhanden. Offen ist nur ein Randbereich von Plate I.
- **Revisionen:** Druckdateien Innenteil r2.2 (`bdaa496f…`) und Cover (`8aef4c36…`). Datenstand `product-facts.json` `2026-12-05.r2.2-live`, `print-spec.json` r4, `sales-config.json` r3.3 (verweist auf r2.2-live).

## Website (Stand 08.12.2026)

- **Grundlage ist V2** (PR 18, Squash `6f2ba0b`). Baseline V1 `952258a` (Branch `website-baseline-v1`) bleibt zum Vergleich und für eine Rücknahme erhalten.
- **Zwei Überarbeitungen im Auftrag des Eigentümers** (07. und 08.12.2026):
  - Ton (PR 22): Die Texte sprechen Leser an, die das Buch kennen. Doppelte Hinweise und das Etikett „Confirmed“ an den Spezifikationen sind entfernt. Cover-Hinweis und Limitierungshinweis sind unverändert.
  - Optik (PR 23): Tafel IX groß direkt unter dem Kaufbereich, Detail Fig. 40 mit dem Druckmaß dieser Ausgabe, Vorher/Nachher vor „Why this edition“, Einband auf Tuchgrün. Einzelheiten in `website/design-system.md`.
- **Vorschau auf GitHub Pages** (seit 08.12.2026, Freigabe des Eigentümers): `https://emfau88.github.io/EmfauPublishing/`. Die Adresse ist öffentlich erreichbar, jede Seite trägt `noindex`, der Kaufbutton bleibt gesperrt. Der Workflow `.github/workflows/pages-preview.yml` baut nach jedem Merge in `main` neu. Abschalten: Settings → Pages → „Unpublish site“. Das ist eine Vorschau, kein Launch: keine Domain, keine Werbung, keine Verlinkung von außen.
- **Der Kaufbutton bleibt gesperrt:** `checkout_enabled: false` und keine Freigabe in `website/release/approvals.json`. Die Entscheidung liegt beim Eigentümer.
- **Hosting für den Launch ist offen.** Vorbereitet ist Cloudflare Pages (`website/cloudflare-setup.md`, kostenlos, Domain etwa 11 € pro Jahr). GitHub Pages trägt die Vorschau; für eine Verkaufsseite sind GitHubs Bedingungen eine Grauzone (`website/hosting-options.md`).
- **Vor einer Veröffentlichung fehlen:** Kontakt-E-Mail, Impressumsdaten, geprüfte Rechtstexte (Platzhalter in eckigen Klammern sind sichtbar).
- **Manuelle Geräte- und Browsertests stehen aus:** `website/manual-test-checklist.md`, inklusive der Frage, ob die fixierte mobile Bestellleiste Inhalte verdeckt.
- **Markenname** bleibt zentral austauschbar (`website/site.config.json`). Das Restrisiko aus dem Firmennamen der EMFAU GmbH hat der Eigentümer am 13.12.2026 bewusst in Kauf genommen. **Keine Domainregistrierung, keine Markenanmeldung, keine bezahlte Werbung** vor der physischen QK und der Klärung der rechtlichen Fragen.
- Physische Prüfliste ergänzt um die Scanstreifen auf Tafel II und IX (PR 19).

Tests auf `main` (`ab17fc2`, 08.12.2026): Website 38 Tests, 35 bestanden, 3 übersprungen (sie erwarten den Pfad `/mnt/project-files` der früheren Agentenumgebung); E2E 60/60 (12 Routen × 5 Viewports). Die Buch-Tests wurden nicht erneut ausgeführt (zuletzt 12/12 auf `6f2ba0b`); Buch und Cover sind seitdem unverändert.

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
| Audience / Explicit | General/Trade, Adult / No (Eigentümerentscheidung, am 06.12.2026 bestätigt) |
| Vertrieb | Lulu Bookstore an, General Access an, Lulu Direct nicht ausgewählt, Global Distribution aus |

## Preise und Erlöse (von Lulu bestätigt, Premium B&W)

| Währung | Preis | Druck | Erlös (vor Steuern, Werbung, weiteren Gebühren) |
|---|---:|---:|---:|
| USD | 39,95 | 19,06 | 16,71 |
| EUR | 34,95 | 15,75 | 15,36 |
| GBP | 29,99 | 15,83 | 11,33 |
| CAD | 54,95 | 27,55 | 21,92 |
| AUD | 59,95 | 31,94 | 22,41 |

Hochgeladen: Innenteil `bdaa496f…b0d43c` und Cover `8aef4c36…1efb7c` (Paket `emfau/lulu-upload-r2.2/` in den Projektdateien). Lulu hat daraus `je456k7_DRAFT_print_interior.pdf` und `je456k7_DRAFT_print_cover.pdf` erzeugt und dabei Bilder auf 300 PPI reduziert. Seitenzahl und Geometrie bleiben erhalten (externe Prüfung).

## Abgleich mit `main` nach PR 11, 12 und Sync (05.12.2026)

Buchdaten, Commerce-Konfiguration und Website stimmen jetzt überein: Premium B&W, Paket `0700X1000.BW.PRE.CW.060UC444.MXX`, 160 Seiten, Status live, Preise und Erlöse laut Tabelle, Probeexemplar bestellt, QK offen.

Bei der Integration aufgefallen und behoben: Mit PR 11 kannte die Website den neuen Status `published_lulu_bookstore` nicht. Seitenzahl, Format, Bindung, Papier und Druckart wären auf der Produktseite leer geblieben (1 Unit-Test rot). Jetzt gilt der Status als bestätigt, die Druckart wird als „Premium black and white“ angezeigt. Der Kauf bleibt gesperrt.

Stand vor PR 7, teilweise mit PR 7 erledigt; Rest in Website V2: Überschrift „Checked in print“ durch „Our print quality process“ ersetzen, Innenteil-Vorschauen und Vorher-Nachher mit Quellenangaben einbinden, digitale Coverdarstellung kennzeichnen, Marke Emfau Editions und Claim einbauen, Lulu-Link erst nach Verifizierung.

## Risiken, die ich nicht kleinreden will

1. **Verkauf vor Abnahme des Probeexemplars.** Das Exemplar ist bestellt. Bis es geprüft ist, betrifft jeder Druckfehler jede verkaufte Kopie. Keine Werbung bis zur Abnahme.
2. **Inhaltskennzeichnung „Explicit: No“** bleibt (Eigentümerentscheidung, am 06.12.2026 bestätigt). Dass das Projekt nach der Revision kurz auf „Private Access“ stand, lag an Lulus Ablauf: Jede neue Version startet privat. Eine Inhaltssperre war es nicht. Das Restrisiko einer anderen Einstufung durch Lulu bei den Tieropfer-Passagen bleibt bestehen.
3. **Keine Steuerformulare bei Lulu.** Ob Lulu deshalb Auszahlungen zurückhält oder Quellensteuer einbehält, ist ungeprüft. Agent 02 klärt das anhand der Lulu-Primärquellen, Du entscheidest mit Steuerberater.
4. **Altseite** emfau88.github.io/keyofsolomon: seit dem 06.12.2026 offline (GitHub Pages im Repo `emfau88/keyofsolomon` abgeschaltet, keine Dateien geändert; rückgängig über Settings → Pages, Quelle `main`). **Offen:** Der Whop-Plan war am 06.12. unter seiner direkten Adresse weiter erreichbar. Deaktivieren kann ihn nur der Eigentümer im Whop-Dashboard.
5. **Verlagsname im Buch** ist „Emfau Works“, die Marke soll „Emfau Editions“ werden. Das ist vertretbar, weil Emfau Works der Träger ist. Auf der Website sollte „Emfau Editions, ein Imprint von Emfau Works“ stehen.
6. **Repository ist öffentlich.** Die Entscheidung über die Sichtbarkeit liegt beim Eigentümer und ist offen: GitHub → Repo → Settings → General → ganz unten „Danger Zone“ → „Change repository visibility“. Achtung: Ein privates Repo kann im kostenlosen GitHub-Tarif keine GitHub-Pages-Seite ausliefern; die Vorschau ginge dann offline.

## Zuständigkeiten (laut Eigentümer, 05.12.2026)

Die Tabelle beschreibt die Themenbereiche. Seit dem 06.12.2026 bearbeitet sie ein einzelner Agent.

| Bereich | Aufgaben |
|---|---|
| 02 Commerce | Erledigt: Live-Daten Premium, Preise, Reporting-Vorlage (`commerce/sales-reporting.md`). URL nach Mathers-Korrektur verifiziert (PR 21). Offen: echter Checkout-Endpreis inkl. Versand und Steuern, USt-Abzug in der ersten Abrechnung, Steuerfragen, GPSR- und Händlerpflichten. |
| 01 Website & Marke | Markenprüfung Emfau Editions (DPMA, Unternehmenskennzeichen, Rostock, international), PR 7 korrigieren (siehe oben), Cloudflare-Deployment und Domain-Anleitung, SEO, Social-Vorschauen, datenschutzgerechte Klickmessung zu Lulu, Impressum und Datenschutz. Bestehenden Auftritt weiterverwenden, keine Neugestaltung. |
| 03 Buch | Abgeschlossen (PR 11: Produktionsnachweis `book/production-record.md`, Prüfliste physisches Exemplar). Nur bei Befunden am Probeexemplar wieder aktiv. |

## Deine Entscheidungen und Schritte

Erledigt seit dem 06.12.2026: Mathers-Eintrag bei Lulu korrigiert, URL neu verifiziert (PR 21), Standard-Branch `main`, Branches aufgeräumt, Altseite offline, Website-Texte und Optik überarbeitet (PR 22, 23), Vorschau auf GitHub Pages (PR 25), dunkle Werbeseite als zusätzliche Seite (PR 26), Startseite mit dem Buch im Einstieg und zwei gekennzeichneten Platzhalterbildern (PR 27), Namensentscheidung (13.12.2026).

1. Whop-Plan im Whop-Dashboard deaktivieren, sobald geklärt ist, dass keine Bestellungen oder Kundenansprüche offen sind.
2. Probeexemplar nach Eintreffen mit `book/physical-proof-checklist.md` abnehmen. Daran hängen Werbung und echte Produktfotos.
3. Die Vorschau auf Telefon und Rechner durchgehen (`website/manual-test-checklist.md`) und den Hosting-Weg für den Launch entscheiden.
4. Namensfrage: entschieden am 13.12.2026, Emfau Editions bleibt. Offen ist nur der Kauf der Domain emfaueditions.com durch den Eigentümer. Keine Markenanmeldung ohne anwaltliche Einschätzung.
5. Kontakt-E-Mail und Impressumsdaten festlegen, Rechtstexte prüfen lassen.
6. Kaufbutton freigeben: `checkout_enabled: true` in `commerce/sales-config.json` und Freigabe in `website/release/approvals.json`.
7. Steuerformular bei Lulu und die Umsatzsteuerfrage mit dem Steuerberater klären (`commerce/legal-tax-checklist.md`).
8. Sichtbarkeit des Repositories entscheiden.

## Verbindliche Einschränkungen

Keine weiteren Bücher. Keine unnötigen Agentenläufe. Kein eigener Checkout (kein Shopify, kein WooCommerce). Keine Domainregistrierung, keine Website-Veröffentlichung und keine Werbeausgaben ohne Freigabe. Keine Behauptung einer bestandenen physischen QK. Keine vollständigen Druck-PDFs öffentlich über die Website. Keine persönlichen Steuer-, Adress-, Zahlungs- oder Zugangsdaten im Repository. Änderungen kontrolliert per PR in `main`.

## Git-Stand

**`main` ist Standard-Branch und verbindliche Entwicklungsgrundlage** (umgestellt am 05.12.2026). Gemergte Branches löscht GitHub automatisch. Die zehn Alt-Branches sind am 05.12.2026 gelöscht worden. Offene PRs: keine (Stand 08.12.2026).

| Branch | Zweck |
|---|---|
| `main` | Integrationsstand |
| `website-baseline-v1` | Website V1 (`952258a`), Vergleich und Rücknahme für V2 |
| `archive/2ftqib-cover-draft` | Dauerhafte Sicherung von `42e01a7` (früherer Cover-Entwurf vom alten Standard-Branch, durch PR 8 überholt). **Nicht in `main` integrieren.** Zusätzlich als Bundle `emfau/backup/archive-2ftqib-cover-draft-42e01a7.bundle`. |
| (Website V2) | per Squash in `main` (PR 18), Arbeitsbranch automatisch gelöscht |

Vollsicherung aller 13 Branches vor der Aufräumung: `emfau/backup/emfaupublishing-all-branches-2026-12-05.bundle`.

| PR | Inhalt | Status |
|---|---|---|
| #1, #6, #9, #10 | Integration und Status | gemergt |
| #4, #8, #11 | Buch r2.2, Cover, Produktionsabschluss und Live-Daten | gemergt (#11: `8c3d619`) |
| #3, #5, #12 | Commerce r2, r3, r3.2/r4 live | gemergt (#12: `26cc144`) |
| #2 | Website r2 | gemergt |
| #7 | Website: Produktbilder, Emfau-Editions-Lockup, Landingpage, Cloudflare-Vorbereitung | gemergt (`952258a`) = **Website-Baseline V1** |
| #14 | Commerce: Lulu Publishing Playbook | gemergt (`ea0d160`) |
| #18 | Website V2 (Squash) | gemergt (`6f2ba0b`) |
| #19 | Prüfliste: Scanstreifen Tafel II/IX | gemergt (`3e2f409`) |
| #17, #20 | Statusdokument | gemergt (#20: `a6ddd15`) |
| #21 | Commerce: Lulu-URL nach Listing-Revision, `sales-config.json` r3.3 | gemergt (`6592a8f`) |
| #22 | Website: Ton der Produkttexte | gemergt (`8e2c0ec`) |
| #23 | Website: Tafeln nach vorn, Einband auf dunklem Grund, Detail aus Tafel IX | gemergt (`ab17fc2`) |

### Website-Baseline V1

`952258a1a01aede7c421d31066d799237e54e214` (Merge von PR 7, 05.12.2026). Gesichert als Branch `website-baseline-v1` auf GitHub und als Bundle mit Tag in den Projektdateien `emfau/backup/website-baseline-v1.bundle`. Das ist **keine** Veröffentlichungsfreigabe. Website V2 zweigt von diesem Commit ab, Vergleich und Rücknahme gehen gegen diesen Hash.
Tests auf V1: Website 36/36 (1 übersprungen, weil die Abdeckung im Live-Test liegt), E2E 48/48 (12 Routen × 4 Viewports). Öffentlicher Build: keine PDFs, `X-Robots-Tag: noindex, nofollow`, Kauf gesperrt (`checkout_not_enabled`, `owner_approval_missing`), 160 Seiten und Premium S/W bestätigt.
Bekannte Altlast in V1, für V2: Der Katalog sagt noch „One title is in preparation“, obwohl das Buch live ist.

Integrationstests (05.12.2026, `main` mit PR 11, PR 12 und Sync): Buch 12/12, Website 21/21 (vor dem Sync 20/21, siehe oben), E2E 44/44, JSON gültig, Kostenmodell reproduzierbar. Kein Branch gelöscht, kein Force-Push. Neue PRs der Agenten integriere ich nach grünen Tests.
