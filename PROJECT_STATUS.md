# Projektstatus Emfau Publishing

Stand: 05.12.2026, 16:40 Uhr (MEZ). Ziel: ein physisches, verkaufsfähiges Buch, "The Key of Solomon" (1889). Nichts anderes hat Vorrang.

## Kurzfassung

- Website und Commerce sind für Phase 1 geliefert und warten auf echte Buchdaten.
- Das Buch selbst existiert noch nicht. Es gibt eine getestete Pipeline, aber keine Druck-PDF, keine verifizierte Seitenzahl, keinen Vorher-Nachher-Nachweis. Das ist der einzige kritische Pfad.
- Die alte Seite emfau88.github.io/keyofsolomon verkauft live über Whop ein Buch, das nicht lieferbar ist. Das ist das größte rechtliche und Reputationsrisiko im Projekt und kostet dich fünf Minuten.

## Stand je Agent

| Bereich | Status | Im Repo vorhanden | Fehlt noch |
|---|---|---|---|
| 01 Website & Marke | Runde 1 fertig, Kauf-CTA gesperrt | Statische Site in `website/`, 18 Unit-Tests grün (hier nachgeprüft), 44 E2E laut Test-Report, Markenkonzepte, Design-System, Rechtsentwürfe | Echte Buchassets, Produktseite verkaufsstärker (vor allem mobil), Ursache der zwei leeren Vorschaubilder im mobilen Screenshot, Markenrecherche Rushlight |
| 02 Lulu & Commerce | Runde 1 fertig, wartet auf Dich | Druckspezifikation (7x10 Casewrap, 60# Creme, Std B&W), Kostenmodell, Preisvorschlag 39,95 USD / 34,95 EUR / 29,99 GBP, Kanalempfehlung Lulu Bookstore, Lulu-Setup-Anleitung, Steuer-Checkliste | Echte Seitenzahl (Kalkulation basiert vorläufig auf 166 S. = Anzahl IIIF-Scans, nicht Druckseiten), MwSt-Verhalten im Lulu-Checkout, Freigabe Preis/Kanal |
| 03 Restaurierung & Buch | Arbeitet, kritischer Pfad | Pipeline in `book/pipeline/` (Inventar, Analyse, Seitenabgleich, Restaurierung, Satz, Preflight), 7 Tests grün (hier nachgeprüft) | Vollauflösungs-Scans (Download über Deinen PC läuft), Seitenzuordnung, Vollständigkeitsnachweis, Restaurierungsprotokoll, Druck-PDF, Vorher-Nachher, Preflight-Bericht, Cover, Handoff |

## Konkrete technische Mängel (Agent 03)

1. **Absolute Cloud-Pfade** in `book/pipeline/config/key-of-solomon-1889.toml` (Zeilen 11, 12, 14: `/home/user/work/...`). Auf Deinem PC läuft das so nicht. Pfade müssen relativ zum Repo oder per Umgebungsvariable/CLI-Argument setzbar sein.
2. **Schriftprüfung im Preflight ist kaputt**, nicht nur ungenau. `preflight.py` Zeile 38 speichert `f[1]` aus PyMuPDFs `get_fonts()`. Das ist die Dateiendung (`ttf`, `cff`, `n/a`), nicht der Fonttyp. Zeile 64 vergleicht diese Endung dann mit Typnamen wie `TrueType`. Ergebnis: jede Schrift, auch eine korrekt eingebettete, gilt als "nicht eingebettet". Der Check schlägt bei jeder PDF mit Text fehl und ist damit wertlos. Hier nachgestellt: eingebettete TTF liefert `(…, 'ttf', 'Type0', …)`. Korrekt ist: nicht eingebettet genau dann, wenn die Endung `n/a` ist.

## Blocker

| Blocker | Wer löst | Blockiert |
|---|---|---|
| Vollauflösungs-Scans noch nicht vollständig lokal | Agent 03 über Deinen PC | Alles im Buch und damit alles danach |
| Keine Druck-PDF, keine finale Seitenzahl | Agent 03 | Lulu-Kalkulation, Lulu-Projekt, Probeexemplar, Produktseite |
| Altseite verkauft live ohne lieferbares Produkt | Du | Rechtlich (Vorkasse ohne Leistung), Reputation, Markenwechsel |

## Deine Entscheidungen

1. **Altseite stoppen** (dringend): Whop-Produkt pausieren und "Available now" entfernen bzw. GitHub Pages des Altrepos deaktivieren. Prüfen, ob es bereits Käufe gab, und diese erstatten.
2. **main-Branch anlegen** aus dem vorbereiteten Integrationsstand (siehe unten) und als Standard-Branch setzen.
3. **Preis und Kanal** freigeben (39,95 USD, Lulu Bookstore) oder ablehnen. Kann warten, bis die echte Seitenzahl da ist.
4. **MwSt-Test im Lulu-Checkout** (inklusive oder exklusive) selbst durchklicken, wie mit Agent 02 vereinbart.
5. **Probeexemplar** bestellen, sobald die Druck-PDF den Preflight besteht (kostenpflichtig, braucht Deine Freigabe).
6. **Markenname** erst nach Markenrecherche final. Bis dahin bleibt "Rushlight Editions" Arbeitstitel. Keine Domainregistrierung ohne Dich.

## Nächste Schritte, priorisiert

1. Agent 03: Pfade portabel machen, Font-Check korrigieren (beides klein, sofort).
2. Agent 03: Scans vollständig laden, Seitenzuordnung und Vollständigkeit gegen den Katalog belegen (viii + 114 S., xv Tafeln).
3. Agent 03: Restaurierung laufen lassen, Druck-PDF 7x10 erzeugen, Preflight-Bericht, Vorher-Nachher-Bilder von mindestens 10 repräsentativen Seiten, Cover-PDF mit Rückenbreite für die echte Seitenzahl, Handoff mit Produktdaten.
4. Agent 02: Kosten, Margen und Lulu-Konfiguration mit echter Seitenzahl aktualisieren, Lulu-Projekt-Einrichtung vorbereiten (nicht veröffentlichen), Probebestellung vorbereiten.
5. Du: Probeexemplar freigeben und physisch prüfen. Std vs. Premium B&W entscheidet sich am Exemplar.
6. Agent 01: erst danach Produktseite mit echten Seiten aus der Druck-PDF und echten Fotos des Probeexemplars überarbeiten. Bis dahin keine kosmetische Arbeit.

Nicht tun: weitere Bücher, mehr Recherche, mehr Infrastruktur.

## Git-Stand

Die drei Arbeitsbranches sind **voneinander unabhängige Historien** (je ein Root-Commit, kein gemeinsamer Vorfahr). Jeder Branch schreibt nur in sein eigenes Verzeichnis. Es gibt deshalb **keine Konflikte**, das Zusammenführen ist mit `--allow-unrelated-histories` trivial und hier geprüft.

| Bereich | Branch | Commit | Sicherungs-Tag (nur im Bundle) |
|---|---|---|---|
| 03 Buch (`book/`) | `claude/project-thread-2ftqib` (derzeit Standard-Branch des Repos) | `56ca980` | `backup/2026-12-05/agent03-book` |
| 02 Commerce (`commerce/`) | `agent-02/commerce` | `2f1617f` | `backup/2026-12-05/agent02-commerce` |
| 01 Website (`website/`) | `claude/project-thread-8vj1ll` | `748a5c1` | `backup/2026-12-05/agent01-website` |
| Integration + dieser Status | `claude/project-thread-lfc3ys` | siehe Branch | – |

Es gibt keinen `main`. Standard-Branch ist zufällig der Branch von Agent 03.

**Sicherung:** Tags lassen sich aus dieser Umgebung nicht nach GitHub pushen (Zugriff verweigert). Gesichert ist deshalb doppelt: (a) der Integrationsbranch enthält alle drei Commits als Vorfahren, (b) ein Git-Bundle mit allen Branches und den Tags liegt in den Projektdateien unter `emfau/backup/emfaupublishing-2026-12-05.bundle`. Wer die Tags auf GitHub will: Bundle klonen und `git push origin --tags` von Deinem PC.

### Integrationsstrategie

1. Integrationsbranch `claude/project-thread-lfc3ys` = alle drei Branches per Merge-Commit zusammengeführt plus diese Datei. Keine Historie umgeschrieben, nichts gelöscht. Tests auf dem zusammengeführten Stand: Website 18/18, Buch 7/7.
2. Nach Deiner Freigabe: `main` aus diesem Stand anlegen und in den Repo-Einstellungen als Standard-Branch setzen.
3. Danach arbeitet jeder Agent auf einem Branch, der von `main` abzweigt, bleibt in seinem Verzeichnis und liefert per Pull Request. Gemergt wird nur mit Deiner Freigabe.
4. Neuere Commits auf den alten Agent-Branches werden einfach erneut in `main` gemergt. Alte Branches erst löschen, wenn ihr Stand nachweislich in `main` ist. Die Tags bleiben als Sicherung.
5. Lokaler Ordner auf Deinem PC: laut README committet dort nur Du. Vor Deinem ersten eigenen Commit `main` frisch holen, damit keine zweite unabhängige Historie entsteht.
