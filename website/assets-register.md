# Asset- und Lizenzregister — Agent 01

Stand 05.12.2026. Jede Datei, die in einen Build gelangt, steht hier.

| Pfad | Herkunft | Lizenz / Rechte | Status |
|---|---|---|---|
| `src/assets/fonts/eb-garamond-*.woff2` | npm `@fontsource/eb-garamond` 5.3.0 (Projekt: github.com/octaviopardo/EBGaramond12) | SIL Open Font License 1.1, Lizenztext `EB-Garamond-OFL.txt` wird mit ausgeliefert | geklärt |
| `src/assets/fonts/ibm-plex-mono-*.woff2` | npm `@fontsource/ibm-plex-mono` 5.3.0 (IBM Corp.) | SIL Open Font License 1.1, `IBM-Plex-Mono-OFL.txt` | geklärt |
| `src/assets/brand/*/signet.svg`, `favicon.svg` | eigene Zeichnung von Agent 01 (SVG-Pfade von Hand, `scripts/make_brand_assets.py`) | Eigentum Emfau Works (Auftragsarbeit); keine fremden Vorlagen | geklärt; Markenschutz offen |
| `src/assets/brand/*/wordmark.svg`, `lockup.svg` | aus EB Garamond / IBM Plex Mono in Pfade umgewandelt | OFL erlaubt die Nutzung von Glyphen in Logos (Ausgaben sind keine „Font Software“) | geklärt |
| `src/assets/preview/title-page.webp` | aus dem alten Repo keyofsolomon übernommen; abgeleitet vom Scan Wellcome Collection b24884431 | Scan: **Public Domain Mark** (wellcomecollection.org/works/xhh2qvud, geprüft 05.12.2026); Werk 1889, Mathers † 1918 | geklärt; enthält eine handschriftliche Signatur aus dem Vorbesitz der Scanvorlage (lesbar „Hermann Gollancz“, nicht verifiziert). Agent 03 entscheidet, ob sie im Buch bleibt; Website kennzeichnet das Bild als Quellscan |
| `src/assets/preview/preface.webp` | wie oben | Public Domain Mark | geklärt |
| `src/assets/preview/plate-ii.webp` | wie oben | Public Domain Mark | geklärt; Bearbeitungsstand des alten Exports unbekannt, wird durch verifizierte Vorschau von Agent 03 ersetzt |
| `src/assets/illustration/key-of-solomon-1889-desk*.webp`, `key-of-solomon-1889-hand*.webp`, `key-of-solomon-1889-window.webp`, `key-of-solomon-1889-detail.webp` | KI-generierte Bilder, vom Eigentümer am 13.12.2026 geliefert (nach dem echten Cover als Vorlage); von Agent 01 verkleinert und neu gespeichert | vom Eigentümer bereitgestellt | **Platzhalter.** Entscheidung des Eigentümers vom 13.12.2026, abweichend vom früheren Grundsatz „keine KI-Mockups“. Erscheinen nur mit einer kleinen sichtbaren Marke „Digital illustration“ in der Bildecke und einem Alternativtext, der mit „Illustration:“ beginnt (seit dem 13.12.2026 auf Wunsch des Eigentümers dezenter, ohne zweite Bildunterschrift). `-window` und `-detail` sind Ausschnitte: der Rücken mit erfundenem Text und der zu dicke Buchblock sind weggeschnitten. entfallen automatisch, sobald ein freigegebenes Foto eines gedruckten Exemplars vorliegt. Nicht verwendet wurden die übrigen gelieferten Bilder: zu dicker Buchblock, erfundener Rückentext oder erfundene Innenseiten (ein Faksimile darf keine erfundenen Seiten zeigen). |
| `axe-core` (nur Tests, nicht im Build) | npm 4.14.1 | MPL-2.0 | geklärt |

**Bewusst nicht verwendet:** alle KI-generierten Bilder des alten Repos (1–10.png, file_0000…png, lifestyle-*.png, hero-book.webp, hand-book.webp, cover.webp, og.webp), Cormorant Garamond/Manrope (frei, aber wegen Neuausrichtung ersetzt).

**Offen:** echte Produktfotos nach Probedruck (eigene Fotos des Eigentümers, dann hier eintragen); Vorher/Nachher-Ausschnitte von Agent 03 (`preview_asset_paths`); Open-Graph-Bild im Format 1200×630 aus echtem Material.
