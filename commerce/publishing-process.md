# Wiederholbarer Veröffentlichungsprozess für weitere Titel

> Konkreter Lulu-Ablauf Schritt für Schritt (so für Titel 1 durchgeführt, inkl. Änderung veröffentlichter Projekte): `lulu-publishing-playbook.md`.

Stand 05.12.2026 · Ziel: Jeder neue Titel ohne Umbau der Verkaufsinfrastruktur, mit minimalen Fixkosten.

## Prinzipien

1. **Ein Datenvertrag pro Titel:** `book/product-facts.json` (Agent 03) → `commerce/print-spec.json` + `commerce/sales-config.json` (Agent 02) → Website (Agent 01). Für jeden Titel eigene `product_id`; Dateien später unter `commerce/titles/<product_id>/` ablegen, sobald ein zweiter Titel kommt.
2. **Kalkulation ist Code:** `tools/build_cost_model.py` mit den Lulu-Werten des Titels neu ausführen. Druckkosten immer aus dem Lulu-Kalkulator holen (manuell oder über dieselben Abfragen wie in `print-spec-evidence.md`).
3. **Kanal folgt Inhalt, nicht umgekehrt:**
   - Unveränderter gemeinfreier Text → nur Lulu Bookstore / Lulu Direct.
   - Differenzierte Ausgabe (eigene Einleitung, Anmerkungen, Übersetzung, ≥ 10 eigene Illustrationen) → zusätzlich KDP und IngramSpark **direkt** mit eigener ISBN. Lulu Global Distribution bleibt für PD gesperrt.
4. **Keine Plattformkosten vor Volumen:** eigener Shop erst ab den Schwellen in `channel-decision.md`.

## Gate-Checkliste pro Titel (Kurzfassung)

| Gate | Prüfung | Verantwortlich | Belegdatei |
|---|---|---|---|
| T0 Auswahl | Rechte: Autor > 70 J. tot (EU/UK) **und** US-PD; Scanquelle mit PDM/CC0; Wettbewerb (≥ 5 Ausgaben recherchieren); Differenzierungsidee | Eigentümer + 02 | `titles/<id>/rights.md`, `competition.md` |
| T1 Spezifikation | Format nach Originalgröße, Lulu-Paket-ID, Ränder, Seitenzahlregel | 02 | `print-spec.json` |
| T2 Produktion | Audit, Mapping, Innenteil, Hash | 03 | `product-facts.json` |
| T3 Lulu-Entwurf | Upload, Lulu-Warnungen, Cover-Template, Cover | Eigentümer + 03 | Screenshots, Template lokal |
| T4 Kalkulation | Preis aus Wettbewerb + Kostenmodell, Freigabe | 02 + Eigentümer | `sales-config.json` |
| T5 Proof | Physisch geprüft | Eigentümer | `physical-proof-checklist.md` |
| T6 Launch | Zugriff „Ausgewählt“/„Öffentlich“, URL in sales-config, Website-Link | Eigentümer + 01/02 | neue Revision |
| T7 Nachlauf | 60-Tage-Auswertung: Besuche → Klicks → Verkäufe | 02 | `reports/<id>-60d.md` |

## Zeit- und Kostenrahmen pro Folgetitel (Schätzung, A)

- Fixkosten: 1–2 Probedrucke (ca. 20–45 EUR), sonst 0.
- Die eigentlichen Kosten sind Restaurierungs- und Redaktionszeit. Deshalb: Folgetitel nur, wenn T7 des Vortitels zeigt, dass die Website verkauft.

## Automatisierungspotenzial (erst wenn nötig)

- Lulu Print API (Developer-Zugang, Auftragsdruck per API) erst bei eigenem Shop sinnvoll. Für den Buchshop gibt es nichts zu automatisieren außer der Kalkulation und dem Datenexport an die Website.
- Website liest keine privaten Dateien zur Laufzeit; Export nur über Allowlist (`public_fields_allowlist` in `sales-config.json`).
