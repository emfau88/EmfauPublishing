# Projektstatus Emfau Publishing

Stand: 05.12.2026, 20:15 Uhr (MEZ). Nächster Meilenstein: **physisches Probeexemplar** von "The Key of Solomon" (1889).

## Kurzfassung

- Innenteil r2.2 fertig und vom Eigentümer als Grundlage für Lulu-Upload und Probedruck freigegeben (160 Seiten, SHA-256 `bdaa496f…b0d43c`). Keine weiteren kosmetischen Restaurierungsschleifen.
- Alle drei Bereiche liegen in `main` (PR 4, 3, 2 gemergt), Integrationstests grün, Produktdaten in Buch, Commerce und Website konsistent.
- Es fehlt: druckfähiges Cover. Es hängt am Lulu-Cover-Template für 160 Seiten, und das gibt es erst nach Anlage des Lulu-Entwurfs in Deinem Konto.

## Stand je Bereich

| Bereich | Status | In `main` vorhanden | Fehlt noch |
|---|---|---|---|
| 03 Buch | Innenteil freigegeben, Cover offen | Audit, Seitenzuordnung (175 Zeilen), Restaurierungsprotokoll, Preflight- und Verifikationsbericht, `product-facts.json` r2.2, Pipeline (12 Tests), Cover-Werkzeug `pipeline/tools/cover.py` | Druckfähiges Cover (braucht Lulu-Template), Prüfung Tafelkanten I, X, XIV, XV (I-008). Druck-PDF liegt bewusst nicht in git, sondern in `local-artifacts/book/` und Projektdateien `emfau/book/`. |
| 02 Commerce | r2 fertig, wartet auf Dich | Kalkulation für 160 S.: Druck 17,14 USD / 13,59 EUR (Std B&W), Erlös bei 39,95 USD 18,25 USD; `print-spec.json` und `sales-config.json` r2.2; Anleitung `lulu-draft-and-proof-r2.md` | Lulu-Entwurf und Upload (Dein Konto), Validator-Befund, Std/Premium-Empfehlung, Freigabe Preis und Probedruck |
| 01 Website | r2 fertig, Kauf gesperrt | Produktseite mit Daten aus `product-facts.json`, Freigabe-Gate für Buchbilder, 21 Unit + 44 E2E | Echte Produktfotos (nach Probeexemplar), Freigabe der Vorschaubilder, Markenrecherche Rushlight, Rechtstexte |

## Integrationstests auf `main` (05.12.2026, Commit `cdadb3e`)

| Prüfung | Ergebnis |
|---|---|
| Buch `pytest` | 12/12 grün |
| Website Unit/Build | 21/21 grün |
| Website E2E (11 Routen × 4 Viewports) | 44/44 grün |
| Website-Build liest `book/product-facts.json` ohne Umgebungsvariablen | ok, Produktseite zeigt 160 Seiten, Kauf gesperrt (5 Sperrgründe aktiv) |
| Kostenmodell neu erzeugt | identisch mit `cost-model.csv` im Repo |
| Konsistenz Seitenzahl/Revision/SHA | `product-facts.json`, `print-spec.json`, `sales-config.json`: jeweils 160 S., r2.2, gleicher Innenteil-SHA |

Kleinigkeit ohne Auswirkung: `product-facts.json` nennt noch `print_spec_revision: 2026-12-05.r1`, `print-spec.json` steht auf r2.2 (Druckparameter unverändert). Agent 03 zieht das beim nächsten Commit nach.

## Blocker

| Blocker | Wer löst | Blockiert |
|---|---|---|
| Lulu-Entwurf nicht angelegt, Innenteil nicht hochgeladen | Du (Lulu-Konto) | Validator-Befund, Cover-Template, Cover |
| Druckfähiges Cover fehlt | Agent 03, sobald Template da | Probedruck |
| Freigabe Probedruck (kostenpflichtig) | Du | Physisches Exemplar, echte Produktfotos |
| Altseite emfau88.github.io/keyofsolomon mit Whop-Checkout: Status seit 05.12. nicht erneut geprüft | Du | Rechtlich und Reputation, solange sie live verkauft |

## Deine Entscheidungen

1. Lulu-Entwurf anlegen und Innenteil hochladen (Anleitung: `commerce/lulu-draft-and-proof-r2.md`).
2. Probedruck freigeben: Std, Premium oder beide (Agent 02 liefert Empfehlung; laut Handoff ca. 44 EUR für beide mit Priority).
3. Preis 39,95 USD / 34,95 EUR / 29,99 GBP und Kanal Lulu Bookstore bestätigen.
4. Tafelmaßstab (I-010): erst am Probeexemplar entscheiden.
5. Altseite stoppen, falls noch nicht geschehen.

## Nächste Schritte, priorisiert

1. Du: Lulu-Entwurf, Upload, Template-Export.
2. Agent 03: Cover aus Template erzeugen und prüfen; `print_spec_revision` nachziehen; Tafelkanten I, X, XIV, XV kurz gegen ein zweites Digitalisat prüfen, keine Neurestaurierung ohne konkreten Fehlernachweis.
3. Agent 02: Std vs. Premium vergleichen, Empfehlung für den Probedruck, kompakte Klickanleitung für Dein Lulu-Konto.
4. Du: Probedruck bestellen und physisch prüfen (`book/physical-proof-checklist.md`).
5. Agent 01: Platz für echte Produktfotos vorbereiten, Kauf weiter gesperrt; Fotos erst nach Eintreffen des Exemplars.

Nicht tun: weitere Bücher, Domainregistrierung, öffentliche Veröffentlichung, kostenpflichtige Bestellungen ohne Deine Freigabe.

## Git-Stand

**`main` ist die verbindliche Entwicklungsgrundlage.** Neue Branches zweigen von `main` ab, Pull Requests zielen auf `main`. Der GitHub-Standard-Branch steht weiter auf `claude/project-thread-2ftqib`. Umstellung auf drei Wegen gescheitert und nicht weiter verfolgt: von hier `HTTP 403: Repository settings writes are not permitted through this proxy.`; auf Deinem PC von der Auto-Modus-Sicherheitsprüfung blockiert; im Browser `Could not change the default branch`. Lesend geprüft: keine Rulesets, kein Branch-Schutz, Admin-Rechte vorhanden.

| PR | Inhalt | Merge-Commit in `main` |
|---|---|---|
| #1 | Integration r1 + Status | `06e6d3f` |
| #4 | Buch r2.2 | `2370514` |
| #3 | Commerce r2 (160 S.) | `8adc561` |
| #2 | Website r2 | `cdadb3e` |

Alle Merges konfliktfrei, da jeder Bereich nur sein eigenes Verzeichnis ändert (`book/`, `commerce/`, `website/`; Website zusätzlich `local-artifacts/website/e2e-report.json`). Kein Branch gelöscht, kein Force-Push; die Agenten-Branches existieren weiter. Sicherung r1 als Git-Bundle mit Tags: Projektdateien `emfau/backup/emfaupublishing-2026-12-05.bundle`.
