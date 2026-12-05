# Designsystem — Konzept „Reading Room“ (Rushlight Editions, vorläufig)

Stand 05.12.2026. Tokens in `src/styles/main.css` (`:root`). Marken-SVGs reproduzierbar mit `npm run brand-assets`.

## Haltung

Ein Lesesaal, kein Antiquitätenladen. Warmes Papier, Eisengallustinte, **eine** rote Akzentfarbe aus der mittelalterlichen Rubrizierung. Bibliografische Angaben werden gesetzt wie eine Katalogkarte (Monospace, klare Zeilen), weil Belegbarkeit das Produkt ist. Echte Scans sind die Bilder; Dekoration entsteht aus Typografie und Rahmen, nicht aus Ornamenten.

**Verboten:** Gold/Goldverläufe, Pentagramme/Sigillen als Deko, Kerzen-Stimmungsbilder, KI-Mockups, Parallax/Scroll-Animationen, Countdown/Knappheit, Fake-Bewertungen.

## Logo und Signet

- **Signet:** eine Binsenkerze (rote Flamme, schmaler Stiel) über einem offenen Buch. Monolinie 2,6 px auf 64er Raster. Datei `src/assets/brand/rushlight/signet.svg`.
- **Wortmarke:** RUSHLIGHT in EB Garamond 500, Versalien, Laufweite +12 %; EDITIONS in IBM Plex Mono, Laufweite +42 %, Rubrikrot. Als Pfade: `wordmark.svg`, `lockup.svg` (Signet links).
- **Favicon:** vereinfachte, gefüllte Variante auf Papiergrund (`favicon.svg`), bei 16 px lesbar.
- **Schutzraum:** mindestens die Flammenhöhe rundum. Mindestgröße Signet 16 px, Lockup 120 px Breite.
- **Nicht:** einfärben in Gold, verzerren, Schatten, Signet ohne Flamme.

## Farben

| Token | Hex | Verwendung | Kontrast auf Paper |
|---|---|---|---|
| `--paper` | #f4efe6 | Grund | – |
| `--paper-2` | #ebe4d6 | Wechselsektionen | – |
| `--paper-3` | #e2d9c7 | Bild-Passepartout | – |
| `--ink` | #1c1a17 | Text, Primärbutton | 15,2:1 |
| `--ink-2` | #4a443b | Sekundärtext, Bildunterschriften | 8,4:1 |
| `--ink-3` | #6b6356 | Labels (nur auf Paper/Paper-2) | 5,2:1 (4,7 auf Paper-2) |
| `--rubric` | #8e2a1e | Akzent, Labels, Flamme | 7,3:1 |
| `--night` | #191714 | Vorschau-Banner, sparsam | – |
| `--focus` | #1f4f8f | Fokusring | – |

Kontraste mit axe-core automatisiert geprüft (WCAG AA). `--ink-3` nicht auf `--paper-3` verwenden (4,2:1, im Test gefunden und behoben).

## Typografie

- **EB Garamond** (OFL) für alles Lesbare: Body 18–19 px, Zeilenhöhe 1,6, Mediävalziffern (`onum`). Überschriften 500, leicht negative Laufweite.
- **IBM Plex Mono** (OFL) für Labels, Navigation, Metadaten, Buttons: 11–13 px, Versalien, Laufweite +10–14 %.
- Maximale Zeilenlänge `--measure: 36rem` (~65 Zeichen).

## Layout

- Container 72rem, Rand `clamp(1.15rem, 4vw, 2.5rem)`. Abstände-Skala `--s1`…`--s6` (0,5–6 rem).
- Raster: einspaltig mobil; ab 56rem Zweispalter (Label/Überschrift links, Inhalt rechts) für Produktabschnitte.
- Sektionen wechseln Paper / Paper-2 mit Haarlinie, keine harten Farbwechsel.

## Komponenten

- **Plate:** Scan auf weißem Grund in Passepartout (`paper-3`) mit Haarlinie und Museums-Bildunterschrift (Mono). Für jedes Buchbild.
- **Record:** Katalogkarte (dl) mit Status-Tag je Wert: Confirmed (grün), Provisional (ocker), Pending (grau). Unbestätigtes ist immer sichtbar markiert.
- **Status-Pill:** „In preparation · not yet available to order“ / „Available · printed to order“.
- **Buy box:** Preis oder „Price to be announced“, Button, Erklärung. Gesperrter Zustand: gestrichelter Rahmen, `disabled` + `aria-disabled`, nicht fokussierbar.
- **Principles:** römisch nummerierte Liste in Rubrikrot.
- **Draft box:** gestrichelter roter Rahmen für Rechtstext-Entwürfe.

## Bildsprache

1. Echte Seiten aus dem Scan oder der fertigen Ausgabe, frontal, unverfälscht.
2. Später: echte Fotos des Probedrucks bei Tageslicht auf neutralem Grund (Leinen, Holz), Hand erlaubt, keine Kerzen, keine Requisiten.
3. Vorher/Nachher-Ausschnitte von Tafeln als Beleg.
4. Keine generierten Bilder. Mockups nur, wenn deutlich als „Illustration“ gekennzeichnet und aus der echten Coverdatei erzeugt.

## Mobile

Mobile first, getestet bei 360/390/768/1440 px ohne horizontales Scrollen. Menü als `<details>` (funktioniert ohne JS, per JS auf Mobil eingeklappt). Touch-Ziele ≥ 44 px (Buttons 48 px hoch).

## Richtlinien für Buchcover (für Agent 03 und künftige Titel)

Gilt für Lulu-Casewrap (bedruckter, matter Einband, kein Prägen).

- **Grund:** eine ruhige Vollfarbe pro Titel aus einer festen Reihenpalette (z. B. Tinte #1c1a17, Ochsenblut #5e1f17, Grünspan #2b3a34, Indigo #22304a, Leinen #d9cfbd). Keine Fotos, keine Verläufe, **kein Goldimitat** (gedrucktes Gold wirkt auf POD billig).
- **Vorderseite:** Titel in EB Garamond, zentriert oder auf festem oberem Drittel; Jahr und Herausgeber in Plex Mono klein darunter. Optional **ein** Element aus dem Buch selbst (z. B. eine Tafel als feine Linienzeichnung in Papierfarbe), nie generierte Symbole.
- **Rücken:** Titel quer (ab 81 Seiten Rückentext möglich laut Agent 02), Signet unten, Reihennummer oben (Mono). Rücken-Layout bei allen Titeln identisch, damit die Reihe im Regal erkennbar ist.
- **Rückseite:** Editionsvermerk (Quelle, Jahr, was verändert wurde), 80–120 Wörter Beschreibung, Signet + Verlagsname, **kein** Barcode (keine ISBN im Bookstore).
- **Technik:** exakt nach Lulu-Projekt-Template, 0,125 in Beschnitt, 0,75 in Sicherheitsabstand + 0,75 in Umschlag, Text ≥ 0,125 in vom Rückenfalz (Werte aus `commerce/print-spec.json`).
- **Innen:** Impressumseite mit Verlagsname, Anschrift (GPSR), Quelle und Restaurierungsvermerk.
