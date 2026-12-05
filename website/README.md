# Website — Verlagsmarke von Emfau Works

Statische, englischsprachige Verlagswebsite, Stand V2 (05.12.2026). Bevorzugte Marke **Emfau Editions** (vorbehaltlich Markenprüfung, siehe `brand-decision.md`). Keine Frameworks, keine Laufzeitabhängigkeiten.

## Voraussetzungen

Node.js ≥ 20. Für Tests zusätzlich Playwright mit Chromium (`npm i -D playwright && npx playwright install chromium`, in der Cloud-Umgebung vorinstalliert). Für die Logo-Generierung optional Python 3 mit `fonttools` und `brotli`.

## Lokal starten

```bash
cd website
npm install                 # nur axe-core für Tests
npm run preview             # baut dist-preview/ und startet http://localhost:4173/
```

Die Vorschau enthält zusätzlich die interne Markenvergleichsseite `http://localhost:4173/internal/brand/` und zeigt auf der Produktseite die geplanten Fotoplätze als beschriftete Rahmen. Der Kaufknopf ist gesperrt, bis die Freigabe vorliegt (siehe unten).

Öffentlicher Build (ohne interne Seiten und ohne Fotoplätze, das ist der Stand für eine Vorschau im Netz):

```bash
npm run build               # -> dist/
npm run serve:public        # http://localhost:4174/
```

Windows: dieselben Befehle in PowerShell im Ordner `website`.

## Auf dem Smartphone testen (ohne Konto, ohne Veröffentlichung)

1. PC und Telefon ins selbe WLAN.
2. `npm run preview` starten.
3. Am PC die IPv4-Adresse nachsehen (Windows: `ipconfig`, zum Beispiel 192.168.178.20).
4. Am Telefon `http://192.168.178.20:4173/` öffnen. Fragt die Windows-Firewall, „Privates Netzwerk“ zulassen.

Die Vorschau ist nur in deinem Netz erreichbar. Zugriffsgeschützte Online-Vorschau: `cloudflare-setup.md`, Abschnitt „Entwicklungsvorschau“.

## Manuelle Tests

Was automatisch nicht prüfbar ist (Safari, Firefox, echte Telefone, Screenreader): `manual-test-checklist.md`.

## V1 gegen V2

- `screenshots/v1/`, `screenshots/v2/`: Startseite, Produktseite, Landingpage, Katalog; Desktop 1440 × 900 und Smartphone 390 × 844; `-fold` ist der Einstiegsbereich ohne Scrollen, `-full` die ganze Seite.
- `screenshots/v2-link-enabled/`: derselbe Stand mit simulierter Kauffreigabe (ändert nichts im Repo).
- `screenshots/compare/`: V1, V2 und V2 mit Kauflink nebeneinander.
- Neu erzeugen: `npm run shots -- v2` und `npm run shots -- v2-link-enabled --link-enabled`. Messwerte: `npm run build && npm run perf -- dist`.

## Übergabedaten anderer Agenten

Der Build liest (nur zur Build-Zeit, nie im Browser):

- `../commerce/sales-config.json` (Agent 02): Preis, Währung, Lulu-Link, `checkout_enabled`
- `../book/product-facts.json` (Agent 03): Seitenzahl, Status, Revision

Buchvorschau-Bilder aus `preview_asset_paths` werden nur im Preview-Build verwendet, öffentlich erst bei `preview_assets_approved_for_public: true`.

Pfade in `site.config.json`, überschreibbar per `EMFAU_COMMERCE_DIR` / `EMFAU_BOOK_DIR`. Fehlen die Dateien, bleibt alles „pending“ und der Kaufbutton gesperrt. Das Build-Log nennt den Kaufstatus und alle Sperrgründe.

## Kaufbutton freischalten (erst nach Probedruck und Launch-Freigabe)

Der Button wird nur aktiv, wenn **alle** Bedingungen erfüllt sind (`lib/purchase.mjs`):

1. `sales-config.json`: `status: "verified"`, `checkout_enabled: true`, gültige `https://www.lulu.com/...`-Produkt-URL
2. `product-facts.json`: `status: "print_files_ready"` oder `"published_lulu_bookstore"`
3. `sales-config.product_facts_revision` == `product-facts.revision`
4. `release/approvals.json`: `purchase_link_approved: true`, `approved_by`, `approved_at`, und beide Revisionen stimmen exakt

## Neues Buch hinzufügen

JSON-Datei nach dem Muster `content/books/key-of-solomon-1889.json` anlegen (`public: true` erst bei Ankündigung). Kein Template ändern. Bilder nach `src/assets/preview/`. Beweis: `content/fixtures/test-fixture-second-book.json` wird im Test gerendert, aber nie öffentlich.

## Marke tauschen

`site.config.json` → `brand.name`, `brand.shortName`, `brand.sub`, `brand.concept` (`emfau` | `rushlight` | `reliquary` | `recto`). Logos neu erzeugen: `npm run brand-assets`.

## Tests

```bash
npm test                    # 20 Unit-/Build-Tests (node:test)
npm run test:e2e            # Playwright + axe-core, 11 Routen × 4 Breiten, schreibt screenshots/
```

## Dateien

| Datei | Inhalt |
|---|---|
| `HANDOFF.md` | Übergabestatus |
| `brand-decision.md` | 10 Namen, Domains, Konflikte, 3 Finalisten |
| `market-and-positioning.md` | Wettbewerb, Marktfrage, Positionierung |
| `legacy-audit.md` | Audit der alten Seite |
| `design-system.md` | Designentscheidungen V2, Tokens, Komponenten |
| `assets-register.md` | Herkunft und Lizenzen |
| `hosting-options.md` | Hosting/Domain/Deployment |
| `legal-drafts.md` | Status der Rechtstext-Entwürfe |
| `analytics-plan.md` | Messkonzept |
| `test-report.md` | Testergebnisse, Messwerte V1 gegen V2 |
| `manual-test-checklist.md` | Ausstehende Tests auf echten Geräten |
| `cloudflare-setup.md` | Geschützte Entwicklungsvorschau (neutraler Projektname), späterer Launch |
| `photo-brief.md` | Anleitung für die Fotos des Probeexemplars |
| `launch-checklist.md` | Schritte bis zur Veröffentlichung |
