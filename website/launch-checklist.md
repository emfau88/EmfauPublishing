# Launch-Checkliste Website (Stand 05.12.2026)

Die Website ist technisch launch-fertig (PR 7). Nichts ist veröffentlicht, nichts registriert.

## Launch-Blocker (müssen vor dem öffentlichen Start erledigt sein)
| # | Blocker | Wer | Aufwand |
|---|---|---|---|
| 1 | Markenprüfung: Rostocker "EMFAU"-Betrieb und emfau.de klären, WIPO und USPTO prüfen (siehe brand-decision.md) | du | 1–2 h |
| 2 | Domain `emfaueditions.com` registrieren (optional zusätzlich `emfau.com`), ca. 11 € pro Domain und Jahr | du, nach 1 | 10 min |
| 3 | Impressum: Name, Anschrift und Kontakt-E-Mail als Cloudflare-Umgebungsvariablen eintragen | du | 5 min |
| 4 | Datenschutz und AGB-Entwürfe prüfen lassen oder bewusst selbst verantworten. Sie sind **nicht rechtlich geprüft**. | du | offen |
| 5 | Kaufbutton: PR 11 und PR 12 in main, danach `checkout_enabled: true` (Agent 02) und dein Eintrag in `website/release/approvals.json` | Koordinator, Agent 02, du | 15 min |
| 6 | Lulu-URL nach der Mathers-Korrektur neu verifizieren. Ändert sie sich, zählt Agent 02 die Revision hoch und du gibst erneut frei. | Agent 02, du | 10 min |
| 7 | Repo privat stellen, danach Cloudflare Pages verbinden (cloudflare-setup.md) | du | 15 min |
| 8 | Launch-Freigabe: `site.baseUrl` und `launchReady: true` | du | 2 min |

## Keine Blocker, aber vor bezahlter Werbung nötig (deine Vorgabe)
- Physische Abnahme des Probeexemplars dokumentieren (Agent 03, Prüfliste). Danach echte Fotos einbauen (photo-brief.md).
- Klickmessung aktivieren (Umami, siehe cloudflare-setup.md), damit Kampagnen über `/go/key-of-solomon-1889/?utm_…` messbar sind.

## Alte Whop-Seite abschalten (emfau88.github.io/keyofsolomon)
Ich ändere das alte Repo nicht ohne deine ausdrückliche Freigabe. Vorschlag für die Reihenfolge:
1. Im Whop-Dashboard prüfen, ob es Bestellungen, Zahlungen oder offene Anfragen gibt. Gibt es welche, diese Kunden zuerst bedienen oder erstatten.
2. Das Whop-Produkt auf "nicht verfügbar" stellen. Den Plan nicht löschen, solange Ansprüche bestehen könnten.
3. Im alten Repo GitHub Pages deaktivieren (Settings → Pages → Unpublish) oder die Seite durch einen Hinweis mit Link auf die neue Domain ersetzen. Letzteres mache ich auf Zuruf.
4. Das Umami-Tracking der Altseite endet damit ebenfalls.

## Rechtliche Restpunkte (Website-seitig, keine Rechtsberatung)
- **Händlerrolle:** Verkauft wird im Lulu Bookstore. Den Kaufvertrag schließt der Kunde mit Lulu, nicht auf unserer Seite. Die Seite "Terms & consumer information" nennt Lulu als Verkaufsort; den genauen Vertragspartner (Platzhalter) bestätigt Agent 02. Ob Emfau Works zusätzlich Pflichten als Verkäufer hat, klärt Agent 02 (legal-tax-checklist.md).
- **GPSR (Produktsicherheit):** Lulu nennt auf dem Lieferschein sich selbst und den EU-Vertreter Easy Access System Europe ([Lulu-Hilfe](https://help.lulu.com/en/support/solutions/articles/64000307882-general-product-safety-regulation-gpsr-)). Auf der Produktseite steht ein Abschnitt "Publisher and product safety" mit Verlag, Drucker und EU-Vertreter. Ob Emfau Works als "Hersteller" (Name auf dem Buch) eigene Angaben im Lulu-Listing oder im Buch braucht, ist offen. Vor Kampagnenstart prüfen (Agent 02).
- **Impressum (§ 5 DDG):** vollständig, sobald die Umgebungsvariablen gesetzt sind. Ohne USt-IdNr. entfällt dieser Abschnitt automatisch.
- **Datenschutz:** Hosting-Abschnitt (Cloudflare, DPA) und gegebenenfalls Umami ergänzen.

## Entscheidungen, die noch bei dir liegen
1. Markenname final, nach Blocker 1
2. Domain kaufen (`emfaueditions.com`, optional `emfau.com`)
3. Klickmessung ja oder nein (Umami, kostenlos)
4. Kaufbutton freigeben (approvals.json)
5. Launch (öffentlich)
6. Whop-Altseite abschalten
