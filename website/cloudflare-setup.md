# Cloudflare: Hosting und Domain (vorbereitet, nicht ausgeführt)

Stand 05.12.2026. Es gibt kein Konto, kein Pages-Projekt, keine Domain und kein Deployment. Jeder der folgenden Schritte braucht deine Freigabe.

## Warum Cloudflare
- Kommerzielle Nutzung ist erlaubt. GitHub Pages schließt Online-Shops aus.
- Pages kostet 0 €. Die Domain kostet beim Cloudflare Registrar den Einkaufspreis, für .com etwa 11 € pro Jahr.
- Die Header-Datei `_headers` (CSP, noindex vor dem Launch) erzeugt der Build automatisch.
- Web Analytics ist optional, kostenlos und setzt keine Cookies. Siehe `analytics-plan.md`.

## Was im Repo vorbereitet ist
| Datei | Zweck |
|---|---|
| `wrangler.toml` | Projektname `emfau-editions`, Ausgabeordner `dist` |
| `npm run deploy:cf` | Baut und lädt manuell hoch (Wrangler 4). Nur nach Freigabe ausführen. |
| `scripts/build.mjs` | Liest `EMFAU_IMPRINT_JSON` und `EMFAU_CONTACT_EMAIL` aus der Umgebung. Name und Anschrift kommen so nie ins Repo. |
| `_headers` (Build) | CSP, Sicherheitsheader, `X-Robots-Tag: noindex` bis `launchReady` |

## Schritte nach deiner Freigabe (je 5–10 Minuten)
1. **Markenname festlegen.** Dafür in `site.config.json` die Werte `brand.name`, `brand.shortName`, `brand.sub` und `brand.concept` setzen. Für "Emfau Editions" ist schon alles gesetzt.
2. **Domain registrieren** (kostenpflichtig, deine Entscheidung): bei Cloudflare unter Domain Registration → Register Domains → `emfaueditions.com`. Empfehlung: zusätzlich `emfau.com`, weil sie frei ist und alle Namensvarianten abdeckt.
3. **Repo privat stellen** (GitHub → Settings → General → Danger Zone → Change visibility). Cloudflare Pages kann auch private Repos bauen.
4. **Pages-Projekt anlegen:** Workers & Pages → Create → Pages → Connect to Git → `emfau88/EmfauPublishing`.
   - Production branch: `main`
   - Root directory: `website`
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Environment variables (Production):
     - `NODE_VERSION` = `22`
     - `EMFAU_CONTACT_EMAIL` = deine Kontaktadresse
     - `EMFAU_IMPRINT_JSON` = `{"name":"…","street":"…","city":"…"}`
5. **Vorschau-Deployments schützen:** Jeder Branch bekommt eine öffentlich erreichbare `*.pages.dev`-Adresse. Vor dem Launch entweder unter Settings → Builds → Preview deployments "None" wählen oder Cloudflare Access aktivieren (kostenlos für bis zu 50 Nutzer).
6. **Domain verbinden:** Pages-Projekt → Custom domains → `emfaueditions.com` und `www` (Weiterleitung auf eine Variante).
7. **Launch** (öffentlich, deine Freigabe): in `site.config.json` `site.baseUrl` = `https://emfaueditions.com` und `site.launchReady` = `true` setzen. Danach werden robots.txt, Sitemap, Canonical-Links und absolute og:image-URLs erzeugt. Kaufbutton siehe HANDOFF.md.

## Datenschutz vor dem Launch
- Den Cloudflare-Auftragsverarbeitungsvertrag (DPA) in den Self-Serve-Bedingungen prüfen und in der Datenschutzerklärung Abschnitt 2 eintragen.
- Die Rechtstexte bleiben Entwürfe. Sie sind nicht rechtlich geprüft.
