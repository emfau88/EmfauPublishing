# Website — Verlagsmarke von Emfau Works

Statische, englischsprachige Verlagswebsite. Vorläufige Marke **Rushlight Editions** (Entscheidung offen, siehe `brand-decision.md`). Keine Frameworks, keine Laufzeitabhängigkeiten.

## Voraussetzungen

Node.js ≥ 20. Für Tests zusätzlich Playwright mit Chromium (`npm i -D playwright && npx playwright install chromium`, in der Cloud-Umgebung vorinstalliert). Für die Logo-Generierung optional Python 3 mit `fonttools` und `brotli`.

## Lokal starten

```bash
cd website
npm install                 # nur axe-core für Tests
npm run preview             # baut dist-preview/ und startet http://localhost:4173/
```

Die Vorschau enthält zusätzlich die interne Markenvergleichsseite `http://localhost:4173/internal/brand/` und zeigt vorläufige Preise mit Kennzeichnung.

Öffentlicher Build (ohne interne Seiten, ohne unbestätigte Preise):

```bash
npm run build               # -> dist/
npm run serve:public        # http://localhost:4174/
```

Windows: dieselben Befehle in PowerShell im Ordner `website`.

## Übergabedaten anderer Agenten

Der Build liest (nur zur Build-Zeit, nie im Browser):

- `../commerce/sales-config.json` (Agent 02): Preis, Währung, Lulu-Link, `checkout_enabled`
- `../book/product-facts.json` (Agent 03): Seitenzahl, Status, Revision

Buchvorschau-Bilder aus `preview_asset_paths` werden nur im Preview-Build verwendet, öffentlich erst bei `preview_assets_approved_for_public: true`.

Pfade in `site.config.json`, überschreibbar per `EMFAU_COMMERCE_DIR` / `EMFAU_BOOK_DIR`. Fehlen die Dateien, bleibt alles „pending“ und der Kaufbutton gesperrt. Das Build-Log nennt den Kaufstatus und alle Sperrgründe.

## Kaufbutton freischalten (erst nach Probedruck und Launch-Freigabe)

Der Button wird nur aktiv, wenn **alle** Bedingungen erfüllt sind (`lib/purchase.mjs`):

1. `sales-config.json`: `status: "verified"`, `checkout_enabled: true`, gültige `https://www.lulu.com/...`-Produkt-URL
2. `product-facts.json`: `status: "print_files_ready"`
3. `sales-config.product_facts_revision` == `product-facts.revision`
4. `release/approvals.json`: `purchase_link_approved: true`, `approved_by`, `approved_at`, und beide Revisionen stimmen exakt

## Neues Buch hinzufügen

JSON-Datei nach dem Muster `content/books/key-of-solomon-1889.json` anlegen (`public: true` erst bei Ankündigung). Kein Template ändern. Bilder nach `src/assets/preview/`. Beweis: `content/fixtures/test-fixture-second-book.json` wird im Test gerendert, aber nie öffentlich.

## Marke tauschen

`site.config.json` → `brand.name`, `brand.shortName`, `brand.concept` (`rushlight` | `reliquary` | `recto`). Logos neu erzeugen: `npm run brand-assets`.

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
| `design-system.md` | Tokens, Typografie, Komponenten, Cover-Richtlinien |
| `assets-register.md` | Herkunft und Lizenzen |
| `hosting-options.md` | Hosting/Domain/Deployment |
| `legal-drafts.md` | Status der Rechtstext-Entwürfe |
| `analytics-plan.md` | Messkonzept |
| `test-report.md` | Testergebnisse |
