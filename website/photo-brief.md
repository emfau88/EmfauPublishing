# Produktfotos: Vorgaben und Einbau

Die Website ist für echte Fotos des gedruckten Probeexemplars vorbereitet. Solange keine freigegebenen Fotos vorliegen, zeigt sie die digitale Innenteil-Ansicht. Diese ist als "Not a photograph" gekennzeichnet.

## Regeln
- Nur echte Fotos eines physischen Exemplars. Keine Mockups, keine Renderings, keine KI-Bilder und kein Composing.
- Erlaubt sind Zuschnitt, Belichtung, Weißabgleich und Geraderichten. Nicht erlaubt: Flecken, Druckfehler oder Kanten wegretuschieren. Fehler des Probedrucks sind ein Befund, sie werden nicht kaschiert.
- Ein Foto erscheint öffentlich nur, wenn im Slot alle diese Angaben gesetzt sind: `approved: true`, `approved_by`, `approved_at` und `photo_of_revision`. `photo_of_revision` ist die product-facts-Revision des fotografierten Exemplars, zum Beispiel `2026-12-05.r2.2`.
- Die Bildunterschrift bekommt automatisch den Zusatz "Photograph of the printed proof copy (interior …)". Wenn das Foto ein fertiges Verkaufsexemplar zeigt, setzt man `"copy_kind": "production"`.
- Das Repo ist öffentlich. Ein nicht freigegebenes Foto darf nie committet werden. Ein Unit-Test schlägt fehl, sobald eine Bilddatei in `content/photos/` liegt, die zu keinem freigegebenen Slot gehört.
- Fotos schalten keinen Kauf frei. Der Kauf-Button bleibt über `release/approvals.json` gesperrt.

## Shotlist (Slots in `content/photos/key-of-solomon-1889.json`)
| Slot | Verwendung | Motiv |
|---|---|---|
| hero-closed | Hauptbild Produktseite, Startseite, Katalog, Vorschaubild für Links | Geschlossenes Buch, Vorderseite, Dreiviertel-Ansicht, neutraler Untergrund, Tageslicht, Hochformat 4:5 |
| spread-plate | Galerie | Aufgeschlagen bei einer Pentakel-Tafel, von oben, beide Seiten ganz im Bild |
| spine | Galerie | Buchrücken mit Deckelkante, zeigt die Dicke |
| title-page | Galerie | Titelseite mit der Signatur des Vorbesitzers |
| paper-detail | Galerie | Nahaufnahme von Text und Papier im Streiflicht, zeigt die Druckqualität ehrlich |
| scale | Galerie | Buch in der Hand oder neben einem bekannten Gegenstand, zeigt die Größe 7 × 10 in |
| social | Vorschaubild für Links (optional) | Querformat 1200 × 630, Zuschnitt des Hauptbilds |

## Technik
- JPEG oder WebP, sRGB, lange Kante 2000 bis 2400 px, unter 600 KB pro Bild.
- Dateiname ohne Leerzeichen, zum Beispiel `hero-closed.webp`.
- Smartphone reicht, wenn man bei Tageslicht ohne Blitz fotografiert und die Kamera ruhig hält.

## Einbau (dauert etwa 5 Minuten)
1. Die Dateien nach `website/content/photos/key-of-solomon-1889/` legen.
2. Im jeweiligen Slot `file`, `alt` (englisch, beschreibend) und `caption` (englisch, ein Satz) eintragen.
3. Zur internen Prüfung `npm run preview` ausführen. Nicht freigegebene Fotos erscheinen dort mit dem Hinweis "Internal preview".
4. Nach der Freigabe durch den Eigentümer die Felder `approved`, `approved_by`, `approved_at` und `photo_of_revision` setzen. Danach `npm test` und `npm run test:e2e` ausführen und erst dann committen.
