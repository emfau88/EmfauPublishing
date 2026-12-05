# Testbericht — Agent 01

## V2 (05.12.2026, Claude Fable 5.2)

| Befehl | Ergebnis |
|---|---|
| `npm test` | **37 bestanden**, 0 Fehler, 1 übersprungen (alter Test für vorläufige Preise, trifft seit dem Live-Status nicht mehr zu) |
| `npm run test:e2e` | **60 Seitenprüfungen (12 Routen × 360/390/768/1024/1440 px), 0 Fehler**, keine axe-Befunde (WCAG 2.0/2.1 A und AA) |

Neu geprüft: Galerie wechselt die Ansicht; Bestellleiste ist an der Kaufbox verborgen und danach sichtbar, mit Preis; Preis auf der Landingpage und Hauptaktion der Startseite liegen im ersten Bildschirm (390 × 844 und Desktop × 900); Katalog sagt nicht mehr „in preparation“; Cover-Mock-up trägt auf allen drei Seiten den Digital-Hinweis; leere Fotoplätze nur im Preview-Build; unbenutzte Schriften werden nicht ausgeliefert.

Im Test gefunden und behoben: sanftes Scrollen (`scroll-behavior`) ließ nachgeladene Bilder im Testlauf aus und wurde entfernt; versteckte Galerie-Bilder luden nie (Galerie lädt die Seite jetzt erst beim Antippen); Linkname der Hero-Abbildung wich vom Bildtext ab; seitlich scrollbare Fotoplatz-Leiste war nicht per Tastatur erreichbar.

### Seitengewicht und Ladezeit, V1 gegen V2
`npm run perf`, Chromium, 390 × 844, kalter Cache, lokaler Server ohne Kompression. Vergleichswerte zwischen zwei Builds, keine Felddaten. Kein Lighthouse.

| Seite | V1 ganze Seite | V2 ganze Seite | V2 bis zum ersten Bildschirm | LCP V1 / V2 | CLS |
|---|---|---|---|---|---|
| Startseite | 199 kB, 10 Anfragen | 335 kB, 13 Anfragen | 335 kB | 72 / 104 ms | 0 / 0 |
| Produktseite | 893 kB, 17 Anfragen | 558 kB, 18 Anfragen | 409 kB | 60 / 64 ms | 0 / 0 |
| Landingpage | 362 kB, 12 Anfragen | 419 kB, 15 Anfragen | 419 kB | 52 / 64 ms | 0 / 0 |

Einordnung: Die Produktseite ist 37 % leichter (kleinere Seitenbilder, Galerie lädt nach, zwei Schriften weniger). Startseite (+136 kB) und Landingpage (+57 kB) sind schwerer, weil sie jetzt Titelblatt, Tafeln und Vorher/Nachher zeigen, die V1 dort nicht hatte. Die LCP-Werte auf localhost sagen wenig über echte Netze; kein Layout-Sprung in beiden Fassungen.

Nicht abgedeckt: nur Chromium, kein Safari, kein echtes Telefon, kein Screenreader von Hand, Cloudflare-Schritte nicht selbst ausgeführt, Lulu-Link nicht angeklickt (auf der Seite noch gesperrt).

---

## Stand V1 (r2), unverändert

Datum: 05.12.2026 (r2 nachgeführt) · Umgebung: Cloud-Container, Node 22.23.5, Playwright Chromium (vorinstalliert), axe-core 4.14.1.

## Ausgeführte Befehle und Ergebnisse

| Befehl | Ergebnis |
|---|---|
| `npm install` | 0 vulnerabilities |
| `npm test` | **20/20 bestanden** (r2), 0 übersprungen |
| `EMFAU_COMMERCE_DIR=<Agent-02-Übergabe> npm run test:e2e` | **44 Seitenprüfungen (11 Routen × 360/390/768/1440 px), 0 Fehler**, 0 axe-Befunde jeder Schwere |
| `npm run build` | 10 Seiten, 1,1 MB, Kauf gesperrt (Gründe im Log) |
| `npm run build:preview` mit Agent-02-Daten | 11 Seiten, vorläufiger Preis 39,95 $ als „Provisional price, not confirmed“ |

## Abgedeckt

**Unit/Build (`tests/unit/`):**
- Kauf-Adapter: ohne Übergaben gesperrt; mit echter Agent-02-r1-Konfiguration gesperrt; nur bei allen Gates aktiv; Revisionskonflikt, veraltete Eigentümerfreigabe, fehlende Freigabe trotz URL, `checkout_enabled=false`, nicht druckfertig, falsches Produkt sperren; URL-Validierung (nur https lulu.com-Produktseiten, kein http, keine Fremd-/Täuschungsdomain, kein `javascript:`); alter Whop-Link kann nie aktivieren.
- Build: alle Pflichtrouten; interne Markenseite nicht öffentlich; keine PDFs, keine KI-Mockups, keine Strings wie whop/umami/„Available now“/„FREE U.S. SHIPPING“/Druckkosten/Hashes/Pfade im öffentlichen Build; kein vorläufiger Preis öffentlich; JSON-LD ohne `offers`; `noindex`, kein canonical, keine Sitemap ohne Domain; Fixture-Buch rendert mit demselben Template und nie öffentlich; Markenname-Tausch nur über Config (kein Rest „Rushlight“); freigegebener Testzustand aktiviert Lulu-Link und `offers`, interne Felder bleiben verborgen.

**E2E (`tests/e2e/run-e2e.mjs`):** HTTP 200, keine Konsolenfehler, keine Anfragen an fremde Hosts, kein horizontales Scrollen, axe WCAG 2.0/2.1 A+AA, keine Links zu lulu.com/whop.com, erster Tab-Fokus = Skip-Link, gesperrter Kaufbutton `disabled` + `aria-disabled` + nicht per Tab erreichbar, Event `book_detail_view` erfasst, Mobilmenü startet geschlossen und öffnet.

## Im Test gefundene und behobene Fehler

1. `label-content-name-mismatch` auf allen Seiten (aria-label des Markenlinks wich vom sichtbaren Text ab) → aria-label entfernt.
2. Kontrast 4,22:1 der Bildunterschriften auf Passepartout → Farbe `--ink-2` (6,9:1).
3. Kontrast der Farbmuster-Beschriftung auf der internen Markenseite → Beschriftung unter die Muster.
4. `node --test <ordner>` funktioniert in Node 22 nicht → Glob im npm-Script.
5. Zwei leere Vorschaubilder im mobilen Screenshot (Audit 05.12.): Artefakt des Testlaufs, kein Seitenfehler. Die Bilder haben `loading="lazy"`, und der Full-Page-Screenshot wurde ohne Scrollen aufgenommen, sodass der Browser sie nie angefordert hat (gemessen: naturalWidth 0 vor dem Scrollen, 1109/1141 px danach). Der Test scrollt jetzt vor jedem Screenshot durch die Seite und schlägt fehl, wenn ein Bild nicht geladen ist. Screenshots neu erzeugt.

## Nicht abgedeckt (ehrlich)

- Keine Lighthouse-Messung durchgeführt, daher keine Performance-Werte. Indizien: 1,1 MB Gesamtbuild, keine Fremd-Requests, ein 1,6 KB Script, Schriften selbst gehostet und vorgeladen.
- Nur Chromium, kein Safari/Firefox, keine echten Mobilgeräte.
- Screenreader nicht manuell getestet (nur axe-Regeln).
- Echter Lulu-Link nicht getestet (existiert noch nicht).
- CSP-Header (`_headers`) nicht auf einem echten Host verifiziert, nur erzeugt.

## Artefakte

- Screenshots: `website/screenshots/` (home, catalogue, product, standards, brand-concepts je 390 und 1440 px; Mobilmenü offen 390 px).
- Vollständiger Bericht je Seite und Breite: `local-artifacts/website/e2e-report.json` (nicht versioniert).

## Nachtrag 06.12.2026: Bestellleiste
Die Leiste ist auf dem Telefon (390 × 844) 70 px hoch, das sind 8 % der Bildschirmhöhe. Der E2E-Lauf prüft in allen fünf Breiten auf Produktseite und Landingpage: (1) Beim Durchlaufen der Seite in 300-px-Schritten liegt die Leiste nie über einem Bestellknopf; sie blendet sich aus, sobald eine Kaufbox sichtbar ist (vorher blieb sie über der zweiten Kaufbox am Seitenende stehen, behoben). (2) Am Seitenende steht die letzte Fußzeile über der Leiste. (3) Beim Durchgehen mit der Tabulatortaste landet kein Bedienelement hinter der Leiste. Bilder: `screenshots/orderbar-product-390.jpg`, `screenshots/orderbar-landing-390.jpg`. Grenze: Die Leiste verdeckt naturgemäß die untersten 70 px des gerade gescrollten Inhalts; auf echtem iPhone Safari (Home-Balken) noch von Hand prüfen, siehe `manual-test-checklist.md` Nr. 6 bis 8.
