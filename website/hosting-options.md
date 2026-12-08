# Hosting und Deployment — Empfehlung Agent 01

Stand 05.12.2026. Keine Konten angelegt, nichts deployt, keine Domain registriert.

## Anforderungen

Statische Seite (≈ 1 MB), kommerzielle Nutzung erlaubt, eigene Domain + HTTPS, Deploy aus Git, keine laufenden Kosten außer Domain, DSGVO-tauglich, privates Repo möglich.

## Optionen

| | **Cloudflare Pages** (Empfehlung) | Netlify Free | GitHub Pages |
|---|---|---|---|
| Kosten | 0 € | 0 € (300 Credits/Monat, Bandbreite 20 Credits/GB) | 0 € |
| Kommerzielle Nutzung | erlaubt (allgemeine Self-Serve-Bedingungen) | auf Pricing-Seite nicht ausdrücklich geregelt | **ausgeschlossen** für „online business, e-commerce site“ |
| Limits | 500 Builds/Monat, 20.000 Dateien, 25 MiB/Datei, keine Bandbreitengrenze genannt | Credit-Modell, bei Überschreitung unklar (Free hat keine Auto-Recharge) | 1 GB, 100 GB/Monat soft |
| Eigene Domain + HTTPS | ja, automatisch | ja | ja |
| Privates Repo | ja (GitHub-Integration) | ja | nur mit kostenpflichtigem Plan |
| `_headers`-Datei | ja (vom Build erzeugt) | ja | nein |
| Datenschutz | Cloudflare, Inc. (USA), DPA in den Self-Serve-Bedingungen, EU-US Data Privacy Framework (vor Launch verifizieren) | Netlify, Inc. (USA), DPA verfügbar | GitHub, Inc. (USA) |
| Quelle | [CF Pages Limits](https://developers.cloudflare.com/pages/platform/limits/) | [Netlify Pricing](https://netlify.com/pricing) | [GitHub Pages Limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) |

**Domain:** Cloudflare Registrar verkauft .com zum Selbstkostenpreis (11,17 $ Erstjahr und Verlängerung laut Porkbun-Vergleich vom 05.12.2026, netto). Alternative mit deutschem Vertragspartner: INWX (Preis nicht geprüft). GoDaddy/Namecheap verlängern deutlich teurer (23,19 $ / 20,18 $).

Laufende Kosten realistisch: **ca. 11–13 € pro Jahr** (nur Domain).

## Empfohlener Ablauf (erst nach Freigabe von Marke, Domain, Rechtstexten)

1. Repo auf **privat** stellen (Masterplan; derzeit öffentlich).
2. Cloudflare-Konto (Eigentümer), Pages-Projekt mit GitHub verbinden, Root `website/`, Build-Befehl `npm ci && npm run build`, Ausgabe `website/dist`. Node ≥ 20.
3. Hand-off-Dateien: Die Build-Umgebung sieht `commerce/` und `book/` nur, wenn sie im Repo liegen. Alternative: veröffentlichte Werte vor dem Deploy prüfen (Build-Log zeigt Kaufstatus und Gründe).
4. Domain verbinden, HTTPS automatisch, `www`→Apex-Weiterleitung.
5. Vor Launch in `site.config.json`: `baseUrl`, `launchReady: true`, Kontakt-E-Mail. Erst dann werden canonical, Sitemap und indexierbare robots.txt erzeugt.
6. Preview-Deployments von Branches sind bei Cloudflare **öffentlich erreichbar** (zufällige URL). Nicht als „privat“ betrachten; ggf. Cloudflare Access (kostenlos bis 50 Nutzer) davorschalten.

## Rollback

Cloudflare Pages behält jedes Deployment; Rollback per Klick auf ein früheres Deployment. Kauf-CTA zusätzlich sofort abschaltbar über `release/approvals.json` (`purchase_link_approved: false`) + neuer Build.

## Vorschau auf GitHub Pages (seit 08.12.2026)

Der Eigentümer wollte die Seite ohne weiteres Konto ansehen können. Dafür läuft eine Vorschau unter `https://emfau88.github.io/EmfauPublishing/`.

- **Ablauf:** `.github/workflows/pages-preview.yml` führt nach jedem Merge in `main` die Unit-Tests aus, baut `website/dist` und veröffentlicht den Ordner. Manuell: Actions → „Website preview (GitHub Pages)“ → „Run workflow“.
- **Basispfad:** Die Seite liegt unter `/EmfauPublishing/`. Der Build setzt den Pfad mit `EMFAU_BASE_PATH` vor alle Adressen, die mit `/` beginnen. Ohne die Variable bleibt der Build unverändert (Cloudflare, eigene Domain). Lokal nachstellen: `EMFAU_BASE_PATH=EmfauPublishing npm run build`, dann mit derselben Variable `npm run serve:public`.
- **Was dort nicht gilt:** GitHub Pages wertet `_headers` nicht aus. Die CSP und `X-Robots-Tag` fehlen also, `noindex` kommt nur aus dem Meta-Tag jeder Seite. `robots.txt` liegt unter dem Projektpfad und wird von Suchmaschinen nicht gelesen.
- **Kein Zugriffsschutz:** Jeder mit der Adresse sieht die Seite, samt vorläufigem Markennamen und den Platzhaltern in den Rechtstexten.
- **Grenze:** Das ist eine Vorschau. Für den Verkaufsstart gilt die Tabelle oben; GitHubs Bedingungen schließen Seiten aus, die vor allem dem Online-Geschäft dienen.
- **Abschalten:** Settings → Pages → „Unpublish site“, oder den Workflow deaktivieren.
