# Verkaufsreporting (minimal)

**Rhythmus:** Am 1. jedes Monats, Dauer etwa 10 Minuten.

1. Lulu-Konto öffnen, „Sales & Payments“ aufrufen, Vormonat wählen und als CSV exportieren. Den Export **nur lokal** ablegen, nicht ins Repo, denn er kann Käuferdaten enthalten.
2. In `sales-report-template.csv` je Währung eine Zeile ausfüllen: Stückzahl, von Lulu gemeldeter Erlös, Rückerstattungen, Auszahlung (PayPal). Diese Datei enthält nur Summen und keine personenbezogenen Daten.
3. Erlös pro Stück gegen den Sollwert prüfen: **USD 16,71, EUR 15,36, GBP 11,33**. Liegt EUR deutlich darunter (ca. 13,5), zieht Lulu die USt vorab ab. Dann `sales-config.json` und `cost-model` korrigieren.
4. Besuche: Lulu liefert keine Seitenaufrufe. `page_visits` und `cart_adds` erst füllen, wenn die eigene Website Klicks auf den Shop-Link zählt (Aufgabe Agent 01, nach Freigabe).

**Kennzahlen:** Stück pro Monat, Erlös pro Stück, Klicks bis Kauf (sobald Daten vorliegen), Reklamationen.

**Entscheidungsschwellen** (Vorschlag, nicht freigegeben):
- Unter 5 Stück in 60 Tagen: Positionierung und Preis überprüfen, kein Werbebudget.
- Ab etwa 20 Stück im Monat: Lulu Direct beziehungsweise einen eigenen Shop neu rechnen (`channel-decision.md`).

**Buchhaltung:** PayPal-Auszahlung = Betriebseinnahme. Lulu-Abrechnung als Beleg aufbewahren.
