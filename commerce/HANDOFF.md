# HANDOFF — Agent 02 (Publishing Operations & Commerce)

- **Datum / Revision:** 05.12.2026 · r4 (live)
- **Status:** LIVE (Lulu Bookstore, Premium B&W). Offen: physischer Proof, Listing-Korrekturen, Steuerberater
- **Arbeitsbereich:** `commerce/`, `local-artifacts/commerce/`

## Update r4.1 — 05.12.2026, 22:45 UTC

- Neu: `lulu-publishing-playbook.md` (Ist-Prozess Lulu-Veröffentlichung, Änderung veröffentlichter Projekte).

## Update r4 — 05.12.2026, 22:30 UTC (LIVE)

- **Buch live** im Lulu Bookstore, Projekt je456k7, **Premium B&W**, 39,95 USD / 34,95 EUR / 29,99 GBP / 59,95 AUD / 54,95 CAD. Der Verkaufsstart **ohne physischen Proof** ist eine Eigentümerentscheidung und keine bestandene QC.
- `print-spec.json` r4: Paket PRE, live, Lulu-Kompression auf 300 PPI. `sales-config.json` r3: live, Produkt-URL, PRE-Kosten, von Lulu bestätigte Erlöse in allen fünf Währungen, Kundenpreise. `cost-model.csv` neu erzeugt; die PRE-Zeilen treffen Lulus Erlöswerte exakt.
- Neu: `launch-live.md` (Linkprüfung, Listing-Mängel, Kundenpreise, Richtlinie, Steuerformulare, Impressum), `sales-reporting.md` und `sales-report-template.csv`.
- Offen: physischer Proof, Erlösrisiko durch USt-Abzug (erste EU-Abrechnung prüfen), Listing-Korrekturen L1 und L2.

---

## Update r3 — 05.12.2026, 19:30 UTC

- **Cover-Template 160 S. beschafft** ohne Login über Lulus öffentlichen Generator (dieselbe Abfrage wie der Kalkulator-Button): Gesamtgröße 16,375 × 11,75 in, je Deckel 7,25 × 10,5 in, **Rücken 0,625 in (15,87 mm)**, Umschlag 0,625 in, Sicherheitsrand 0,625 in ab Umschlagkante, Barcode-Feld optional 3,622 × 1,26 in. Template-PDF SHA-256 c2506d79…488aa0b79. Werte in `print-spec.json` r3.
- Kompakte Eigentümer-Anleitung: `lulu-owner-steps.md` (ersetzt lulu-draft-and-proof-r2.md), inkl. Vergleich Standard/Premium und Probedruck-Empfehlung (beide Varianten, ca. 45 EUR).

---

## Update r2 — 05.12.2026, 16:30 UTC

- Agent 03 hat den Innenteil geliefert: **160 Seiten**, Preflight PASS, SHA-256 bdaa496f…b0d43c (`book/product-facts.json` r2.2, PR #4; r2.1 Limitierungssatz S. 2, r2.2 Tafelränder bereinigt).
- Neu gerechnet: Druck 17,14 USD / 13,59 EUR / 13,51 GBP (Std B&W). Erlös bei 39,95 USD / 34,95 EUR / 29,99 GBP: **18,25 USD / 17,09 EUR / 13,18 GBP**.
- Aktualisiert: `print-spec.json` r2, `sales-config.json` r2, `cost-model.csv`, `tools/build_cost_model.py`, Kopfnotiz in `pricing-analysis.md`.
- Neu: `lulu-owner-steps.md` mit der Anleitung für Entwurf, Upload, Validator, Template und Probedruck (vorbereitet, nichts ausgeführt).
- **Wartet auf dich:** Lulu-Entwurf anlegen und Innenteil hochladen (dein Konto) → Validator-Befund und Cover-Template an Agent 03 → Cover → Freigabe für den Probedruck (ca. 44 EUR für Std + Premium, Priority).

---

## Eingaben
- `README_START.md`, `PUBLISHING_MASTERPLAN.md`, `agents/AGENT_02_LULU_AND_COMMERCE.md`, `agents/AGENT_03_RESTORATION_AND_PRINT.md` (gelesen, unverändert)
- Keine Buch-PDFs gelesen (nicht nötig für diese Phase). `book/product-facts.json` existiert noch nicht → Seitenzahl 166 als Arbeitsannahme.

## Tatsächlich erledigt
1. Lulu-Regeln aus Primärquellen geprüft (Hilfecenter, Book Creation Guide) und **Live-Werte aus dem Lulu-Kalkulator** (öffentliche GraphQL-Schnittstelle, kein Login) abgefragt: Verfügbarkeit aller 7×10-Pakete, Druckkosten für 11 Konfigurationen × 4 Seitenzahlen × 3 Währungen, Versand in 9 Länder, Erlösformeln Bookstore und Direct.
2. Verifizierte Druckspezifikation erstellt und an Agent 03 gemeldet.
3. Vertriebswege verglichen (Lulu Bookstore, Lulu Direct, Lulu Global, KDP, IngramSpark) mit Primärquellen zu PD-Regeln.
4. Reproduzierbares Kostenmodell (Skript + CSV), Preisanalyse mit 6 Wettbewerbsausgaben, Preisempfehlung, Testplan.
5. Lulu-Einrichtungsanleitung, Metadaten-Entwurf (EN), Rechts-/Steuerprüfliste, Quellenregister, sales-config, Prozess für Folgetitel.

## Dateien
| Pfad | Inhalt |
|---|---|
| `commerce/print-spec.json` | Druckspezifikation r1 (provisional nur wegen Seitenzahl/Proof/Template) |
| `commerce/print-spec-evidence.md` | Beleg je Parameter, Druckkostentabelle, kritische Bewertung |
| `commerce/channel-decision.md` | Kanalentscheidung mit Begründung und Wechselkriterien |
| `commerce/cost-model.csv` | 48 Zeilen: Markt × Druckqualität × Preis × Kanal |
| `commerce/tools/build_cost_model.py` | erzeugt cost-model.csv; Formeln im Kopf dokumentiert |
| `commerce/pricing-analysis.md` | Kosten, Erlöse, Break-even, Wettbewerb, Preisempfehlung, Testplan |
| `commerce/lulu-setup-guide.md` | Schritt-für-Schritt für dich, inkl. Kurzliste |
| `commerce/product-metadata.md` | englische Shop-Texte (Entwurf), verbotene Claims |
| `commerce/legal-tax-checklist.md` | Muss/Soll/Optional + Fragen an den Steuerberater |
| `commerce/source-register.md` | 31 Quellen mit Datum und Befund |
| `commerce/sales-config.json` | Datenvertrag, `checkout_enabled=false`, URL null |
| `commerce/publishing-process.md` | Gate-Prozess für weitere Titel |
| `local-artifacts/commerce/lulu-api-snapshot-2026-12-05.json` | Rohdaten der Lulu-Abfragen (nicht versioniert) |

## Kernergebnisse
- **Konfiguration bestätigt:** 7×10 Casewrap, matt, 60# Creme, Standard B&W existiert genau so (Lulu-Paket `0700X1000.BW.STD.CW.060UC444.MXX`, 24–800 Seiten). Druck 17,37 USD / 13,74 EUR / 13,69 GBP bei 166 Seiten.
- **Nicht verfügbar:** Leinen mit Prägung bei 7×10 · Farbe auf Creme · jeglicher Retail-Vertrieb für diese Konfiguration.
- **Kanal:** Lulu Bookstore. Erlös bei 39,95 USD: 18,06 USD pro Exemplar.
- **Preisempfehlung:** 39,95 USD · 34,95 EUR · 29,99 GBP (statt 49,95 USD).
- **Startkosten:** ca. 20–42 EUR für 1–2 Proofs; Break-even nach etwa 3 Verkäufen.

## Unbequeme Wahrheiten (bitte nicht überlesen)
1. **Das Produkt ist austauschbar, solange es nur ein Faksimile ist.** Der Scan ist kostenlos online, ein Faksimile-Reprint von Cambridge University Press kostet 25 USD, Textausgaben gibt es ab 8 USD. Ein Hardcover für 45–50 USD inklusive Versand verkauft sich nur, wenn die Website die Qualität sichtbar beweist.
2. **Amazon und Buchhandel sind für dieses Produkt geschlossen.** Weder über Lulu noch direkt über KDP oder IngramSpark: Die nehmen undifferenzierte, frei verfügbare Public-Domain-Inhalte nicht bzw. nur mit „Annotated“-Kennzeichnung und eigenem Beitrag an. Jeder Verkauf muss also von deiner eigenen Reichweite kommen.
3. **„Skalierbar“ ist so noch nicht gegeben.** Mehr Faksimile-Titel heißen nicht mehr Reichweite, sondern mehr Restaurierungsarbeit bei gleich niedrigem Traffic. Der eigentliche Hebel ist eine **editorische Differenzierung** (Einleitung, Anmerkungen, Register). Erst damit öffnen sich KDP/Ingram mit eigener ISBN. Das ist eine Geschäftsmodell-Entscheidung für dich, keine Vertriebsfrage.
4. **Das Geldrisiko ist winzig, das Zeitrisiko nicht.** Erst Nachfrage beweisen (60-Tage-Test), dann Titel 2.

## Tests / Prüfungen
- JSON-Dateien mit `python3 -m json.tool` validiert: OK.
- Kostenmodell-Skript ausgeführt, Stichprobe gegen Kalkulator-Anzeige (160 S. = 13,59 EUR) stimmt.
- Nicht getestet: echte Lulu-Dateiprüfung, Cover-Template, Checkout/Steuerausweis, physischer Druck.

## Zugriffslimitierungen
- Kein Lulu-Konto genutzt (bewusst). UI-Bezeichnungen aus Hilfeartikeln, nicht aus dem Konto.
- Download von assets.lulu.com per Shell blockiert; Inhalte per Web-Fetch gelesen.
- GitHub: Das Repo `emfau88/EmfauPublishing` ist **öffentlich** und leer. Nicht gepusht, siehe unten.

## Annahmen (nicht bestätigt)
- Seitenzahl 166 · USt-Behandlung im Buchshop · Zahlungsgebühr 2,9 % + 0,30 im Direct-Modell · DE 7 % / UK 0 % USt auf Bücher · Lulu als faktischer Verkäufer.

## Offene Risiken (Priorität)
- **P0:** Repo öffentlich, obwohl der Masterplan „privat“ verlangt → vor jedem Push auf privat stellen.
- **P1:** Steuerliche Einordnung der Lulu-Erlöse (Steuerberater) vor dem ersten Verkauf.
- **P1:** Nachfrage unbewiesen, kein Amazon-Zugang (siehe oben).
- **P2:** Standard- vs. Premium-S/W-Qualität ungetestet; DE-Lieferzeit 13–17 Tage im Standardversand.

## Entscheidungen für dich
1. Repo auf privat stellen (dann pushe ich den Stand als Branch).
2. Preis freigeben (Empfehlung 39,95 USD / 34,95 EUR / 29,99 GBP).
3. Kanal Lulu Bookstore für den Start bestätigen.
4. Ein oder zwei Proofs (Std und Premium B&W) bestellen, sobald der Innenteil fertig ist.
5. Strategisch: Soll Titel 1 später eine differenzierte Ausgabe (mit Einleitung/Anmerkungen) bekommen, um KDP/Ingram zu öffnen?

## Übergabe an andere Agenten
- **Agent 03:** `commerce/print-spec.json` r1 (bereits gemeldet). Benötigt: finale gerade Seitenzahl → ich rechne neu.
- **Agent 01:** `commerce/sales-config.json` r1 – nur Allowlist-Felder öffentlich, `checkout_enabled=false`, keine Lulu-URL. Website muss die Leseprobe/Vorher-Nachher liefern (der Lulu-Buchshop zeigt keine Vorschau).

## Nächste konkrete Arbeit
1. Nach deinem Test-Warenkorb: USt-Behandlung in `pricing-analysis.md` finalisieren.
2. Nach Seitenzahl von Agent 03: `print-spec.json` r2 + Kostenmodell neu.
3. Nach Innenteil-Upload: Cover-Template prüfen, an Agent 03.

## Kosten
- Keine Ausgaben. Agentenkosten nicht messbar.
