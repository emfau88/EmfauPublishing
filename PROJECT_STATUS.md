# Projektstatus Emfau Publishing

Stand: 05.12.2026, 21:40 Uhr (MEZ). Nächster Meilenstein: **physisches Probeexemplar** von "The Key of Solomon" (1889).

## Kurzfassung

- **Druckdateien fertig und vom Eigentümer freigegeben.** Innenteil r2.2 (160 S.) und Cover (gestalterische Freigabe 05.12., inkl. „A classic of Western esotericism“ und „landmark“). Keine weiteren Design- oder Restaurierungsschleifen.
- Alles Relevante liegt in `main`, Tests sind grün, die Hashes sind überall konsistent.
- **Offen sind nur noch drei Punkte:** (1) endgültige Verlagsmarke, (2) technische Validierung durch Lulu beim Upload, (3) physische Druckqualität am Probeexemplar.

## Druckdateien (nicht in git, bewusst)

| Datei | SHA-256 | Größe | Geometrie |
|---|---|---|---|
| `interior-print-ready.pdf` | `bdaa496fb84aae5bbf76cb44e30dbebe57fef2adb427511c8e9e18c9b9b0d43c` | 105.798.436 B | 160 S., 7,25 × 10,25 in inkl. Beschnitt |
| `cover-print-ready.pdf` | `8aef4c36e3874ed1ba7dbaec1e97cf545780815cd3e4d2ba3af88c1dbe1efb7c` | 12.564.422 B | 16,375 × 11,75 in, Rücken 0,625 in, Schriften eingebettet |

Ablage:
- **Upload-Paket (eingefroren):** Projektdateien `emfau/lulu-upload-r2.2/` mit beiden PDFs, `SHA256SUMS`, `lulu-owner-steps.md` und `physical-proof-checklist.md`.
- **Arbeitsablage:** Projektdateien `emfau/book/`, auf dem PC `local-artifacts\book\agent03-cloud-r2\`.

Gleicher Cover-Hash in `book/product-facts.json`, `commerce/print-spec.json` und `commerce/lulu-owner-steps.md`. Nachgerechnet gegen die Datei: stimmt.

**Reproduzierbare Coverproduktion** liegt in `main`: `book/pipeline/tools/cover.py` und der `[cover]`-Abschnitt in `book/pipeline/config/key-of-solomon-1889.toml`. Alle Maße kommen aus dem Lulu-Template, die Texte aus Config und `product-facts.json`. Aufruf: `python tools/cover.py --config … --interior … --spine-in 0.625 --wrap-in 0.625 --out …`. Den Neuaufbau bis auf denselben Hash habe ich hier nicht nachgeprüft, weil die restaurierten Scans nur auf Deinem PC liegen.

## Stand je Bereich

| Bereich | Status | Offen |
|---|---|---|
| 03 Buch | Innenteil und Cover fertig. Tafelkanten X, XIV, XV gegen ein zweites Exemplar geprüft (de Laurence 1914, BYU-Scan): kein Verlust. Tafel I ist dort nicht enthalten, also nicht gegengeprüft. | Lulu-Prüfmeldungen einarbeiten, falls welche kommen. `print_spec_revision` in `product-facts.json` steht noch auf r1 (ohne Auswirkung). |
| 02 Commerce | r3: Cover-Template 160 S. beschafft, Anleitung `commerce/lulu-owner-steps.md`, Std/Premium-Vergleich | Wartet auf Deinen Upload und die Probedruck-Freigabe |
| 01 Website | r2 in `main`, Kauf gesperrt. PR 7 (Slots für echte Produktfotos) liegt offen und ist bewusst **nicht** gemergt, weil die Freigabe fehlt. | Fotos erst nach dem Probeexemplar, Verlagsmarke, Rechtstexte |

## Integrationstests auf `main` (05.12.2026, Commit `3ca08ae`)

Buch `pytest` 12/12 · Website Unit/Build 21/21 · Website E2E 44/44 · Kostenmodell reproduziert identisch · JSON-Dateien gültig · Seitenzahl 160, Revision r2.2, Innenteil- und Cover-Hash konsistent.

## Deine Entscheidungen

1. **Probedruck freigeben.** Empfehlung von Agent 02: Standard **und** Premium S/W in einer Sendung, Priority nach DE, **ca. 45 EUR** insgesamt (Druck 29,34 EUR plus Versand plus ggf. USt; die genaue Summe zeigt der Warenkorb). Ohne physischen Vergleich wäre die Wahl geraten. Premium kostet rund 1,9 USD mehr pro verkauftem Buch.
2. **Verlagsmarke** (Arbeitstitel Rushlight Editions) erst nach Markenrecherche. Im Lulu-Entwurf das Imprint vorerst leer lassen.
3. **Preis** 39,95 USD / 34,95 EUR / 29,99 GBP und Kanal Lulu Bookstore: erst nach Abnahme des Probeexemplars nötig.
4. **Tafelmaßstab (I-010):** am Probeexemplar entscheiden.
5. **Altseite** emfau88.github.io/keyofsolomon mit Whop-Checkout stoppen, falls noch nicht geschehen. Seit dem Vormittag des 05.12. nicht erneut geprüft.

## Deine Schritte im Lulu-Konto

Ausführlich in `commerce/lulu-owner-steps.md`. Kurzform:
1. Hashes der beiden PDFs prüfen (`Get-FileHash … -Algorithm SHA256`).
2. lulu.com → Erstellen → Gedrucktes Buch → Lulu-Buchshop. Titel, Sprache, Kategorie eintragen. Public Domain, **keine ISBN**, Mathers als Übersetzer/Herausgeber.
3. Innenteil hochladen, Format **7 x 10 in · Hardcover Case Wrap · Standard B&W · 60# Cream · Matte**.
4. Prüfmeldungen von Lulu wörtlich notieren und an Agent 03 geben.
5. Template herunterladen, Rücken muss 0,625 in sein. Dann `cover-print-ready.pdf` hochladen und die Vorschau prüfen.
6. Speichern, Zugriff **Privat**, **nicht veröffentlichen**.
7. Nach Deiner Freigabe: Probedruck bestellen (siehe Entscheidung 1) und nach `book/physical-proof-checklist.md` prüfen.

Zugangs-, Steuer- und Zahlungsdaten gibst nur Du ein.

## Git-Stand

**`main` ist die verbindliche Entwicklungsgrundlage.** Neue Branches zweigen von `main` ab, PRs zielen auf `main`. Der GitHub-Standard-Branch steht weiter auf `claude/project-thread-2ftqib`. Die Umstellung ist gescheitert (Proxy 403 / Auto-Modus-Block / `Could not change the default branch`) und wird nicht weiter verfolgt.

| PR | Inhalt | Merge-Commit |
|---|---|---|
| #1 | Integration r1 + Status | `06e6d3f` |
| #4 | Buch r2.2 | `2370514` |
| #3 | Commerce r2 (160 S.) | `8adc561` |
| #2 | Website r2 | `cdadb3e` |
| #6 | Status | `f0cca7e` |
| #8 | Buch: finales Cover, Cover-Werkzeug, Tafelkanten | `d121301` |
| #5 | Commerce r3: Cover-Template, Eigentümer-Anleitung | `3ca08ae` |
| #7 | Website: Foto-Slots | **offen, nicht freigegeben** |

Alle Merges konfliktfrei. Kein Branch gelöscht, kein Force-Push. Große PDFs nicht im Repo. r1-Sicherung als Git-Bundle: `emfau/backup/emfaupublishing-2026-12-05.bundle`.
