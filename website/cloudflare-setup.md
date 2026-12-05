# Cloudflare: Hosting und Domain (vorbereitet, nicht ausgeführt)

Stand 05.12.2026. Es gibt kein Konto, kein Pages-Projekt, keine Domain und kein Deployment. Jeder der folgenden Schritte braucht deine Freigabe.

## Entwicklungsvorschau mit Zugriffsschutz (ohne Domain, 0 €)

Der Projektname ist bewusst neutral und enthält weder den Markennamen noch den Buchtitel: **`edition-preview-2612`**. Ist er vergeben, hänge andere Ziffern an. Die Adresse lautet dann `https://edition-preview-2612.pages.dev`.

Ich habe keinen Zugang zu einem Cloudflare-Konto, du machst diese Schritte selbst (etwa 15 Minuten). Reihenfolge einhalten: Der Schutz steht, bevor Inhalte hochgeladen werden.

| Schritt | Was du tust | Woran du siehst, dass es stimmt |
|---|---|---|
| 1 | Auf dash.cloudflare.com ein Konto anlegen (kostenloser Tarif). | Du siehst das Dashboard. |
| 2 | **Workers & Pages → Create → Pages → Upload assets.** Projektname `edition-preview-2612`. Die Datei `website/preview-placeholder/index.html` hochladen und **Deploy** wählen. | `https://edition-preview-2612.pages.dev` zeigt nur „Preview“. Noch liegt nichts Echtes offen. |
| 3 | Im Projekt **Settings → General → Enable access policy.** Cloudflare richtet dabei Zero Trust ein (kostenlos bis 50 Nutzer, fragt nach einem Team-Namen und einer Zahlungsart mit 0 €). Team-Name ebenfalls neutral wählen. | Unter Access erscheint eine Anwendung für `*.edition-preview-2612.pages.dev`. |
| 4 | Bei dieser Richtlinie **Manage**, dann unter **Access → Applications** das Projekt öffnen und **Configure**. Bei **Public hostname** im Feld Subdomain den Stern (`*`) löschen und speichern. Bei einem Namenskonflikt den Anwendungsnamen ändern. | Die Anwendung gilt jetzt für `edition-preview-2612.pages.dev`. |
| 5 | Zurück ins Pages-Projekt, **Settings → General → Enable access policy** ein zweites Mal. | Es gibt zwei Anwendungen: eine für die Hauptadresse, eine für `*.…pages.dev`. |
| 6 | In beiden unter **Policies** nur deine E-Mail-Adresse zulassen (Include → Emails). | Niemand sonst steht in der Liste. |
| 7 | Privates Browserfenster: `https://edition-preview-2612.pages.dev` öffnen. | Du siehst die Cloudflare-Anmeldung, nicht „Preview“. **Wenn nicht: hier aufhören und Bescheid geben.** |
| 8 | Im Pages-Projekt **Create deployment**. Das Zip `website-v2-preview.zip` (Projektdateien, `emfau/website/v2/`) entpacken und den Ordnerinhalt hineinziehen, oder im Repo `npm run build` ausführen und den Ordner `website/dist` hineinziehen. | Nach Anmeldung mit Einmalcode erscheint die Startseite. |
| 9 | Am Telefon dieselbe Adresse öffnen, mit dem Einmalcode anmelden und `manual-test-checklist.md` durchgehen. | Seite läuft auf dem Telefon. |

Schritte 3 bis 5 folgen der Cloudflare-Dokumentation „Pages → Known issues → Enable Access on your *.pages.dev domain“ (abgerufen 05.12.2026). Ich konnte sie mangels Konto nicht selbst durchklicken.

Was der Build zusätzlich tut, unabhängig von Access: `robots.txt` sperrt alles, jede Seite trägt `noindex, nofollow`, `_headers` setzt `X-Robots-Tag: noindex, nofollow`. Das hält Suchmaschinen fern, ist aber kein Zugriffsschutz. Den liefert nur Access.

Hochgeladen wird der öffentliche Build (`dist/`). Er enthält keine internen Seiten, keine PDFs, keine Kalkulation und keine ungenehmigten Bilder (per Test abgesichert). Den Preview-Build (`dist-preview/`) nicht hochladen. Der Markenname steht im Seiteninhalt, nicht in der Adresse. Er kommt aus `site.config.json` und lässt sich dort jederzeit tauschen, danach neu bauen und hochladen.

Ein per Direct Upload angelegtes Projekt lässt sich später nicht auf Git-Anbindung umstellen. Für den späteren Launch legst du ein zweites Projekt an (Abschnitt „Schritte nach deiner Freigabe“). Der Projektname in `wrangler.toml` gilt nur für diesen späteren Launch und wird erst festgelegt, wenn der Markenname entschieden ist.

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

## Klickmessung zu Lulu (optional, cookielos)
1. Bei [Umami Cloud](https://cloud.umami.is) ein Konto anlegen (kostenloser Hobby-Tarif) und als Datenregion **EU** wählen. Die Region lässt sich später nicht mehr ändern.
2. Website `emfaueditions.com` hinzufügen und die Website-ID (UUID) kopieren.
3. In `site.config.json` eintragen:
   - `analytics.enabled: true`
   - `provider: "umami"`
   - `scriptUrl: "https://cloud.umami.is/script.js"`
   - `websiteId: "<UUID>"`
4. In der Datenschutzerklärung Anbieter, Region und Speicherdauer ergänzen. Erst danach `privacyNoticeReady: true` setzen, vorher bindet der Build nichts ein.
5. Gemessen werden: Seitenaufrufe, `book_detail_view`, `landing_view` und `outbound_lulu` (Klick auf den Kaufbutton), jeweils mit utm_*. Käufe sieht nur Lulu.

## Datenschutz vor dem Launch
- Den Cloudflare-Auftragsverarbeitungsvertrag (DPA) in den Self-Serve-Bedingungen prüfen und in der Datenschutzerklärung Abschnitt 2 eintragen.
- Die Rechtstexte bleiben Entwürfe. Sie sind nicht rechtlich geprüft.
