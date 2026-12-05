# Projektstatus Emfau Publishing

Stand: 05.12.2026, 16:40 Uhr (MEZ). Ziel: ein physisches, verkaufsfähiges Buch, "The Key of Solomon" (1889). Nichts anderes hat Vorrang.

## Kurzfassung

- Website und Commerce sind für Phase 1 geliefert und warten auf echte Buchdaten.
- Das Buch selbst existiert noch nicht. Es gibt eine getestete Pipeline, aber keine Druck-PDF, keine verifizierte Seitenzahl, keinen Vorher-Nachher-Nachweis. Das ist der einzige kritische Pfad.
- Die alte Seite emfau88.github.io/keyofsolomon verkauft live über Whop ein Buch, das nicht lieferbar ist. Das ist das größte rechtliche und Reputationsrisiko im Projekt und kostet dich fünf Minuten.

## Stand je Agent

| Bereich | Status | Im Repo vorhanden | Fehlt noch |
|---|---|---|---|
| 01 Website & Marke | Runde 1 fertig, Kauf-CTA gesperrt | Statische Site in `website/`, 18 Unit-Tests grün (hier nachgeprüft), 44 E2E laut Test-Report, Markenkonzepte, Design-System, Rechtsentwürfe | Echte Buchassets, Produktseite verkaufsstärker (vor allem mobil), Markenrecherche Rushlight |
| 02 Lulu & Commerce | Runde 1 fertig, wartet auf Dich | Druckspezifikation (7x10 Casewrap, 60# Creme, Std B&W), Kostenmodell, Preisvorschlag 39,95 USD / 34,95 EUR / 29,99 GBP, Kanalempfehlung Lulu Bookstore, Lulu-Setup-Anleitung, Steuer-Checkliste | Echte Seitenzahl (Kalkulation basiert vorläufig auf 166 S. = Anzahl IIIF-Scans, nicht Druckseiten), MwSt-Verhalten im Lulu-Checkout, Freigabe Preis/Kanal |
| 03 Restaurierung & Buch | Arbeitet, kritischer Pfad | Pipeline in `book/pipeline/` (Inventar, Analyse, Seitenabgleich, Restaurierung, Satz, Preflight), portable Pfade, 9 Tests grün (hier nachgeprüft) | Vollauflösungs-Scans (Download über Deinen PC läuft), Seitenzuordnung, Vollständigkeitsnachweis, Restaurierungsprotokoll, Druck-PDF, Vorher-Nachher, Preflight-Bericht, Cover, Handoff |

## Technische Mängel Agent 03 (Stand Commit `a917d2f`)

1. **Absolute Cloud-Pfade: behoben.** Pfade sind jetzt relativ zur Projektwurzel, überschreibbar per `EMFAU_PROJECT_ROOT`.
2. **Schriftprüfung: im Kern behoben.** Der Preflight extrahiert jetzt das Fontprogramm aus der PDF (leer oder `n/a` = nicht eingebettet), mit Tests. 9/9 Tests grün, hier nachgeprüft.
   Ein Rest bleibt: `preflight.py` Zeile 38 speichert weiter `f[1]` (Dateiendung) als „Typ“. Die Sonderregel `ftype == "Type3"` greift deshalb nie, und Type3-Schriften würden fälschlich als fehlend gemeldet. Für ein Bild-Faksimile ist das praktisch irrelevant, die Korrektur auf `f[2]` ist aber eine Zeile.

## Blocker

| Blocker | Wer löst | Blockiert |
|---|---|---|
| Vollauflösungs-Scans noch nicht vollständig lokal | Agent 03 über Deinen PC | Alles im Buch und damit alles danach |
| Keine Druck-PDF, keine finale Seitenzahl | Agent 03 | Lulu-Kalkulation, Lulu-Projekt, Probeexemplar, Produktseite |
| Altseite verkauft live ohne lieferbares Produkt | Du | Rechtlich (Vorkasse ohne Leistung), Reputation, Markenwechsel |

## Deine Entscheidungen

1. **Altseite stoppen** (dringend): Whop-Produkt pausieren und "Available now" entfernen bzw. GitHub Pages des Altrepos deaktivieren. Prüfen, ob es bereits Käufe gab, und diese erstatten.
2. **Standard-Branch auf `main`**: zurückgestellt, siehe Git-Stand. `main` gilt trotzdem.
3. **Preis und Kanal** freigeben (39,95 USD, Lulu Bookstore) oder ablehnen. Kann warten, bis die echte Seitenzahl da ist.
4. **MwSt-Test im Lulu-Checkout** (inklusive oder exklusive) selbst durchklicken, wie mit Agent 02 vereinbart.
5. **Probeexemplar** bestellen, sobald die Druck-PDF den Preflight besteht (kostenpflichtig, braucht Deine Freigabe).
6. **Markenname** erst nach Markenrecherche final. Bis dahin bleibt "Rushlight Editions" Arbeitstitel. Keine Domainregistrierung ohne Dich.

## Nächste Schritte, priorisiert

1. Agent 03: Type3-Rest im Font-Check (eine Zeile).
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
| 03 Buch (`book/`) | `claude/project-thread-2ftqib` (derzeit Standard-Branch des Repos) | `a917d2f` (r1-Sicherung: `56ca980`) | `backup/2026-12-05/agent03-book` |
| 02 Commerce (`commerce/`) | `agent-02/commerce` | `2f1617f` | `backup/2026-12-05/agent02-commerce` |
| 01 Website (`website/`) | `claude/project-thread-8vj1ll` | `2d66606` (r1-Sicherung: `748a5c1`) | `backup/2026-12-05/agent01-website` |
| Integration + dieser Status | `claude/project-thread-lfc3ys` | siehe Branch | – |

`main` ist angelegt (05.12.2026, mit Freigabe) und enthält alle drei Bereiche. Standard-Branch auf GitHub ist noch `claude/project-thread-2ftqib` (Umstellung gescheitert, zurückgestellt). Die leeren mobilen Vorschaubilder waren ein Screenshot-Timing-Problem und sind in `2d66606` behoben.

**Sicherung:** Tags lassen sich aus dieser Umgebung nicht nach GitHub pushen (Zugriff verweigert). Gesichert ist deshalb doppelt: (a) der Integrationsbranch enthält alle drei Commits als Vorfahren, (b) ein Git-Bundle mit allen Branches und den Tags liegt in den Projektdateien unter `emfau/backup/emfaupublishing-2026-12-05.bundle`. Wer die Tags auf GitHub will: Bundle klonen und `git push origin --tags` von Deinem PC.

### Integrationsstrategie

1. Integrationsbranch `claude/project-thread-lfc3ys` = alle drei Branches per Merge-Commit zusammengeführt plus diese Datei. Keine Historie umgeschrieben, nichts gelöscht. Tests auf dem zusammengeführten Stand: Website 18/18, Buch 9/9 (inkl. `a917d2f`).
2. Erledigt: `main` aus diesem Stand angelegt. **`main` ist die verbindliche Entwicklungsgrundlage, unabhängig von der GitHub-Standard-Branch-Einstellung.** Neue Branches zweigen explizit von `main` ab, Pull Requests zielen explizit auf `main`.
   Standard-Branch-Umstellung ist zurückgestellt (05.12.2026). Fehlversuche: (a) aus der Cloud-Umgebung `gh api -X PATCH …` und `gh repo edit emfau88/EmfauPublishing --default-branch main` → `HTTP 403: Repository settings writes are not permitted through this proxy.`; (b) auf dem PC des Nutzers (gh als emfau88, Admin) blockiert die Auto-Modus-Sicherheitsprüfung von Claude Code den Befehl; (c) im Browser durch den Nutzer → GitHub meldet `Could not change the default branch` ohne Grund. Lesend geprüft: keine Rulesets, kein Branch-Schutz, keine PRs, kein Pages, Admin-Rechte vorhanden, GitHub Status normal. Keine weiteren Versuche.
3. Danach arbeitet jeder Agent auf einem Branch, der von `main` abzweigt, bleibt in seinem Verzeichnis und liefert per Pull Request. Gemergt wird nur mit Deiner Freigabe.
4. Neuere Commits auf den alten Agent-Branches werden einfach erneut in `main` gemergt. Alte Branches erst löschen, wenn ihr Stand nachweislich in `main` ist. Die Tags bleiben als Sicherung.
5. Lokaler Ordner auf Deinem PC: laut README committet dort nur Du. Vor Deinem ersten eigenen Commit `main` frisch holen, damit keine zweite unabhängige Historie entsteht.
