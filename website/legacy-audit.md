# Audit der bisherigen Website (keyofsolomon) — Agent 01

Stand: 05.12.2026 · Quelle: `github.com/emfau88/keyofsolomon` (lesend geklont, Commit 63a9f4c) und Live-Seite https://emfau88.github.io/keyofsolomon/ (im Browser des Nutzers geprüft). Das alte Repo wurde **nicht** verändert und nicht nach `website/legacy-reference/` kopiert, weil es KI-Bilder mit Fehlern und eine aktive Checkout-Konfiguration enthält, die nicht weiterverbreitet werden sollen.

## P0 — sofort (Eigentümer, altes Repo)

| Befund | Beleg | Risiko |
|---|---|---|
| **Seite ist live und nimmt Bestellungen an** | Live-Prüfung 05.12.2026: „Available now · Printed to order“, 4 „Order Now“-Buttons, Whop-Embed `plan_Gy9zOq08m5NUr`, Whop-Loader-Script geladen | Zahlungen für ein Produkt ohne Druckdatei, Probedruck und Lieferweg; Verbraucherrecht, Rückabwicklung, Reputationsschaden |
| „FREE U.S. SHIPPING“, „Approx. 2 weeks to U.S. delivery“, „Launch Price“ | index.html | unbelegte Liefer- und Preisversprechen; „Launch Price“ ohne späteren Normalpreis ist irreführend |
| Impressum und Datenschutz sind Platzhalter-Entwürfe | legal-notice.html: „Draft — operator details pending“ | geschäftsmäßige Seite ohne Impressum in DE abmahnfähig (§ 5 DDG) |
| **Produktbilder sind KI-generiert und widersprüchlich** | assets/1.png, 2.png: Cover-Text „THE KING OF THE LEMONS“; 8.png/10.png: „A Grimoire of Sacred Wisdom and Practical Magic“; cover.webp: noch ein anderes Cover | zeigt ein Produkt, das es nicht gibt; Glaubwürdigkeitsverlust bei Entdeckung |
| KI-„Lifestyle“-Personen mit dem Buch | lifestyle-man-home-v3.png, lifestyle-woman-cafe-v5.png | suggeriert reale Kunden/Nutzung |
| Umami-Analytics live, Datenschutz unvollständig | Script cloud.umami.is | DSGVO-Informationspflicht nicht erfüllt |
| GitHub Pages für Shop | GitHub: Pages „not intended for or allowed to be used as a free web-hosting service to run your online business, e-commerce site“ | Verstoß gegen Nutzungsbedingungen |

**Empfehlung:** Whop-Plan deaktivieren, Seite offline nehmen oder durch eine Ein-Zeilen-Seite „in preparation“ ersetzen, bis die neue Seite freigegeben ist.

## P1 — inhaltliche Fehler

- „Only 500 copies produced“: Der Wellcome-Katalog sagt „Limited ed. of 500 numbered copies“. Die Aussage ist sinngemäß belegt, aber das Zitat ist nicht wörtlich. Neue Seite nutzt die Katalogformulierung mit Quelle.
- Spezifikationen als Fakten („160 pages“, „Cream 60#“) obwohl unbestätigt. Agent 02 rechnet aktuell mit 166 Seiten.
- Vergleichstabelle „Solomon Archive ✓ / Typical reprint: may be unclear“: suggestiv; die stärksten Wettbewerber (Cambridge-Faksimile) erfüllen die meisten Punkte ebenfalls.
- Marke „Solomon Archive“ ist an ein Buch gebunden und nicht erweiterbar.

## P2 — Technik/UX

- Hero-Bild `8.png` 2,3 MB PNG als `preload`, insgesamt ~26 MB Assets. Langsam auf Mobilgeräten.
- Kein `og:title`/`og:description`, `og:image` relativ.
- 8 alte `indexN.html`-Versionen im Repo öffentlich erreichbar.
- Schwarz + Gold + Pentagramm-Ästhetik: genau das Klischee, das der Auftrag vermeiden will.
- `api/intent.js` (Vercel-Logger) loggt User-Agent; auf GitHub Pages ohnehin nicht lauffähig.

## Übernommen

| Element | Wie |
|---|---|
| Scans Titelseite, Vorwort, Tafel II (`title-page.webp`, `preface.webp`, `plate-ii.webp`) | als Vorschaubilder, klar als „source scan, 1889“ gekennzeichnet; stammen aus dem PD-Scan (Wellcome, Public Domain Mark) |
| Gedanke „clean the scan, not the history“ | als Leitsatz der Edition Standards |
| FAQ „Warum kaufen, wenn gemeinfrei?“ | ehrlicher neu formuliert |
| Selbst gehostete Schriften ohne Google | beibehalten (andere Schriften) |
| Ehrliche Aussage „Diese Ausgabe ist keine der 500 Originale“ | übernommen |

## Nicht übernommen

Whop, Umami, alle KI-Bilder, Preis/Versand/Lieferzeit-Versprechen, „Launch Price“, „Available now“, Vergleichstabelle, Schwarz-Gold-Design, Marke „Solomon Archive“.
