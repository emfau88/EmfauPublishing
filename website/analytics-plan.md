# Conversion-Messung — Konzept (nicht aktiviert)

Stand 05.12.2026. Es wird **kein** Analytics-Script geladen (`site.config.json` → `analytics.enabled: false`).

## Was messbar ist und was nicht

Der Kauf passiert auf lulu.com. Die Website sieht nur **ausgehende Klicks**, nie Käufe. Klick ≠ Kauf. Verkäufe kommen ausschließlich aus Lulus Erlösberichten.

## Events (bereits im Code vorbereitet, `src/js/site.js`)

| Event | Auslöser | Eigenschaften |
|---|---|---|
| `book_detail_view` | Aufruf einer Buchseite | `path` |
| `outbound_lulu` | Klick auf „Buy on Lulu“ (nur wenn freigegeben) | `product` |

Events landen in `window.__siteEvents` (für Tests). An einen Anbieter gehen sie nur, wenn `analytics.enabled` und ein freigegebener Anbieter-Hook `window.__siteTrack` existiert.

## Kennzahlen (60-Tage-Test, abgestimmt mit Agent 02)

Qualifizierte Besuche Buchseite → Klicks auf Lulu (Klickrate) → Verkäufe laut Lulu-Bericht (Abschlussquote = Verkäufe / Klicks, nur Näherung). Kein Gleichsetzen von Klick und Kauf in Berichten.

## Anbieteroptionen (Entscheidung Eigentümer, vorher Datenschutz anpassen)

1. **Cloudflare Web Analytics** (kostenlos, cookielos, im Pages-Projekt per Klick aktivierbar; Cloudflare bindet dann ein Script von static.cloudflareinsights.com ein, das in der CSP in `_headers` freigegeben werden muss). Zählt Seitenaufrufe, aber keine eigenen Events.
2. **Plausible** oder **Umami Cloud** (cookielos, EU-Hosting bei Plausible, kostenpflichtig bzw. Free-Tier). Unterstützen eigene Events.
3. Ohne Tool: Lulu-Link mit eigenem Parameter, falls Lulu Referrer-Berichte bietet (nicht verifiziert).

Empfehlung: Start mit Option 1 für Besuche; Option 2 erst, wenn der Klick-Funnel wirklich gebraucht wird.

## Update 05.12.2026: Anbieter-Adapter umgesetzt (weiterhin AUS)

`lib/analytics.mjs` unterstützt zwei cookielose Anbieter. Das Skript wird nur eingebunden, wenn alle drei Bedingungen erfüllt sind: `analytics.enabled: true`, vollständige Anbieterdaten und `analytics.privacyNoticeReady: true`. Ist der Anbieter aktiv, nennt die Datenschutzseite ihn automatisch. Die CSP in `_headers` gibt dann nur dessen Hosts frei.

| Anbieter | Konfiguration | Kann |
|---|---|---|
| `umami` (Empfehlung für Kampagnen) | `scriptUrl`, `websiteId` | Seitenaufrufe, eigene Events (`book_detail_view`, `landing_view`, `outbound_lulu` inkl. utm_*), UTM-Berichte. Umami Cloud Hobby ist kostenlos, EU-Region bei der Anmeldung wählbar, 6 Monate Datenhaltung ([FAQ](https://docs.umami.is/docs/cloud/faq)). Do-Not-Track wird respektiert. |
| `cloudflare` | `token` | Nur Seitenaufrufe, keine eigenen Events |

UTM-Parameter liest die Seite nur aus der aktuellen Adresse, auf dem Gerät wird nichts gespeichert. Kampagnen-Links: `/go/key-of-solomon-1889/?utm_source=…&utm_medium=…&utm_campaign=…`.

Grenze bleibt: Wir sehen Klicks auf "Order on Lulu", aber keine Käufe. Verkäufe kommen nur aus Lulus Berichten (Agent 02).
