# Designsystem V2 (05.12.2026)

Umgesetzt in `src/styles/main.css` und `src/templates/`. Modell: Claude Fable 5.2 (`claude-fable-5-2`), Standard-Thinking der Projektumgebung. V1 (Opus 5.5) liegt als `website-baseline-v1` und in `screenshots/v1/`.

## Leitidee: das Buch als Gegenstand, die Seite als Blatt
V1 erklärte die Restaurierung. V2 zeigt zuerst den Gegenstand, nennt sofort Preis und Handlung und liefert danach die Belege. Reihenfolge auf jeder Verkaufsseite (seit 07.12.2026): Objekt, Preis und eine Handlung, Blick ins Buch mit einer großen Tafel, Vorher/Nachher, Unterschied zu anderen Ausgaben, Ablauf der Bestellung, Akte (Spezifikationen, Quelle, Restaurierung, FAQ).

## Entscheidungen und Gründe
| Entscheidung | Grund |
|---|---|
| Eine Schriftfamilie (EB Garamond), IBM Plex Mono entfernt | Die Mono-Etiketten ließen die Seite wie ein Archivsystem wirken. Etiketten sind jetzt gesperrte Versalien derselben Schrift, wie auf einem Titelblatt. Zwei Schriftdateien weniger. |
| Farben: Papier, Tinte, Rubrikrot, dazu Tuchgrün (`--baize`) | Schwarz und Gold gehört dem Einband, nicht der Marke. Grünes Tuch ist die Unterlage eines Lesesaaltischs und trägt Philosophie, Religion und Geschichte genauso wie Esoterik. Rubrikrot bleibt der einzige Akzent und markiert jetzt die Kaufhandlung. |
| Buch als Objekt (`.book`) | CSS-Mock-up aus der echten Cover-Datei: Buchblock in der wirklichen Rückenbreite (0,625 in auf 7,25 in), Gelenk, Schatten. Immer mit dem Hinweis „shown digitally. Not a photograph“. Wird automatisch durch ein freigegebenes Foto ersetzt. |
| Seiten als Blätter (`.sheet`) | Innenseiten liegen als cremefarbene Blätter auf Papier oder Tuch. Der Papierton ist eine Darstellung (Hinweis im Text), gedruckt wird auf Creme. |
| Kaufbox direkt unter dem Titel, feste Bestellleiste | Preis und Handlung sind ohne Scrollen sichtbar (Landingpage) oder einen Fingertipp entfernt (Produktseite mobil). Die Leiste erscheint nur, wenn die Kaufbox nicht im Bild ist. |
| „Why this edition“ nach den Bildbelegen | Beantwortet den Unterschied zu günstigen Nachdrucken mit vier prüfbaren Punkten und nennt die Leser, für die die Ausgabe gemacht ist. Steht seit 07.12.2026 hinter Tafeln und Vorher/Nachher: erst zeigen, dann begründen. |
| Große Tafel und Detail (`.plate-feature`, `.detail`) | Die Tafeln sind der Kaufgrund der Zielgruppe. Tafel IX steht groß direkt unter dem Kaufbereich, daneben Fig. 40 als Ausschnitt mit dem Druckmaß dieser Ausgabe (820 px bei 300 ppi, etwa 7 cm). Keine Aussage zur Originalgröße. |
| Einband auf Tuchgrün | Der schwarze Einband wirkte auf Papier blass. Startseiten-Hero, Galeriebühne, Katalogkarte und die Bühne der Landingpage (ab 56 rem) liegen jetzt auf `--baize`. Das Band „Our first edition“ ist dafür hell. |
| Vorher/Nachher als zwei Blätter | Die freigegebenen Vergleichsbilder werden in Scan und Ausgabe zerlegt (nur Zuschnitt), damit sie auf dem Telefon lesbar bleiben. Kein Schieberegler: Die beiden Fassungen sind nicht deckungsgleich skaliert, ein Regler würde eine Genauigkeit vortäuschen. |
| Startseiten-Hero mit dem Claim der Marke | „Preserving the past. Publishing for the present.“ als H1, dahinter Fig. 40 aus Tafel IX (das Cover-Motiv) als Strichzeichnung. |
| Fotoplätze | Sieben geplante Positionen aus `content/photos/*.json`. Leere Plätze erscheinen nur im Preview-Build als beschriftete Rahmen, öffentlich nie. |

## Tokens
Farben: `--paper #f6f1e7`, `--paper-2 #ede5d6`, `--sheet #fbf7ee`, `--ink #1b1915`, `--ink-2 #49433a`, `--ink-3 #655d50`, `--rubric #8a2a1c`, `--baize #1d2a24`. Kontraste: Fließtext 15,6:1, `--ink-3` auf Papier 5,9:1, Weiß auf Rubrik 8,6:1, Text auf Tuch 12,9:1.
Schrift: EB Garamond 400, 400 kursiv, 500. Fließtext 19/20 px, Zeilenabstand 1,55. H1 bis 80 px, H2 bis 52 px, Etiketten 12,8 px mit 0,17 em Sperrung.
Raster: 76 rem, Spaltenwechsel bei 56 rem, Navigation klappt unter 54 rem ein.

## Komponenten
`.book`, `.sheet`, `.buy` (Kaufbox), `.buybar` (Bestellleiste), `.gallery` mit `.thumbs`, `.checks`, `.reasons`, `.ba-pair`, `.steps` und `.who`, `.strip`, `.plate-feature`, `.detail`, `.slot`, `.fold`, `.record`, `.qa`, `.factline`.

## Regeln, die bleiben
- Kein erfundenes Bild, keine Bewertung, keine Verknappung, kein „limited“ für das neue Produkt.
- Tafel-Aussage nur aus `product-facts.approved_marketing_plate_claim`.
- Tafeln stehen in etwa vier Fünfteln des Textmaßstabs. Nie „near original size“.
- Cover und Innenseiten sind digitale Darstellungen und so beschriftet.
- Markenname nur aus `site.config.json`.
