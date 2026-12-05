# Preis- und Wirtschaftlichkeitsanalyse

Stand 05.12.2026 · Basis: 166 Seiten (Annahme bis Agent 03 die finale Seitenzahl liefert) · 7×10 Casewrap matt, 60# Creme
Rohdaten: `cost-model.csv` (erzeugt mit `tools/build_cost_model.py`), Lulu-Werte in `print-spec-evidence.md`.

> **LIVE r4 (05.12.2026):** Verkauft wird **Premium B&W** zu 39,95 USD / 34,95 EUR / 29,99 GBP. Erlös laut Lulu: **16,71 USD / 15,36 EUR / 11,33 GBP** pro Stück, vor einem möglichen USt-Abzug (siehe `launch-live.md` §3). Break-even eines Proofs (ca. 22 EUR): 2 Verkäufe. Die älteren Werte unten dienen nur als Referenz.

> **Update r2 (05.12.2026, 160 Seiten final laut product-facts r2):** Druck Std B&W 17,14 USD / 13,59 EUR / 13,51 GBP; Premium 19,06 / 15,75 / 15,83. Erlös im Bookstore bei der Empfehlung: **39,95 USD → 18,25 USD · 34,95 EUR → 17,09 EUR · 29,99 GBP → 13,18 GBP** (Std B&W). Premium: 16,71 USD / 15,36 EUR / 11,33 GBP. Die Tabellen unten stehen noch auf 166 Seiten; `cost-model.csv` ist auf 160 aktualisiert. Preisempfehlung unverändert.

## 1. Kostenbasis (F = Lulu, Abruf 05.12.2026)

| Position | USD | EUR | GBP | Status |
|---|---|---|---|---|
| Druck Std B&W, 166 S. | 17,37 | 13,74 | 13,69 | F |
| Druck Premium B&W, 166 S. | 19,36 | 15,98 | 16,10 | F |
| Je +10 Seiten (Std B&W) | ca. +0,38 | ca. +0,25 | ca. +0,30 | F (aus 160→200) |
| Lulu-Anteil Bookstore | 20 % von (Listenpreis − Druck) | | | F |
| Lulu-Direct-Fulfillment | 1,75 | 1,75 | 1,55 | F (pro Bestellung) |
| Mindestlistenpreis Bookstore | = Druckkosten (17,37) | | | F |
| Versand Mail (1 Ex.) | US 5,69 (12–15 T.) | DE 6,19 (13–17 T.) | UK 4,04 (7–9 T.) | F |
| Versand Priority (1 Ex.) | US 14,74 | DE 12,67 | UK 5,04 | F |
| Weitere: AT 7,42 · FR 8,77 · NL 6,92 · CH 8,30 EUR; CA 13,24 · AU 15,53 USD (Mail) | | | | F |
| Wechselkurs, den Lulu intern nutzt | 1 USD = 0,791 EUR = 0,788 GBP | | | F (priceMap) |

Lulu zahlt per PayPal (USD/EUR/GBP/CAD/AUD) ab 5 USD monatlich oder per Scheck ab 20 USD. PayPal kann Gebühren abziehen (Höhe nicht von Lulu festgelegt). Keine Banküberweisung (F, Creator Revenue Guide).

## 2. Erlös pro Exemplar – Lulu Bookstore, Std B&W

| Markt | Listenpreis | Druck | Lulu 20 % | **Erlös Emfau (vor eigener Steuer)** | Käufer zahlt inkl. Mail-Versand, exkl. Steuer |
|---|---|---|---|---|---|
| US | 29,95 USD | 17,37 | 2,52 | **10,06** | 35,64 + Sales Tax |
| US | 34,95 USD | 17,37 | 3,52 | **14,06** | 40,64 + Sales Tax |
| US | **39,95 USD** | 17,37 | 4,52 | **18,06** | 45,64 + Sales Tax |
| US | 49,95 USD | 17,37 | 6,52 | **26,06** | 55,64 + Sales Tax |
| DE/EU | 29,95 EUR | 13,74 | 3,24 | **12,97** | 36,14 (+7 % USt falls aufgeschlagen: 38,67) |
| DE/EU | **34,95 EUR** | 13,74 | 4,24 | **16,97** | 41,14 (44,02) |
| DE/EU | 39,95 EUR | 13,74 | 5,24 | **20,97** | 46,14 (49,37) |
| UK | 24,99 GBP | 13,69 | 2,26 | **9,04** | 29,03 (Bücher in UK 0 % VAT, A) |
| UK | **29,99 GBP** | 13,69 | 3,26 | **13,04** | 34,03 |
| UK | 34,99 GBP | 13,69 | 4,26 | **17,04** | 39,03 |

Premium B&W senkt den Erlös um 1,59 USD / 1,79 EUR / 1,93 GBP pro Exemplar (= 0,8 × Mehrkosten).

**Offen (O):** Ob Lulu die EU-USt auf den Listenpreis aufschlägt oder herausrechnet. Der Steuerartikel ist widersprüchlich („exclusive of product pricing“ vs. „all sales include VAT“). Die priceMap rechnet den Erlös auf den vollen Listenpreis, was für einen Aufschlag spricht. **Muss vor Launch mit einem Test-Warenkorb geklärt werden** (Schritt in `lulu-setup-guide.md`, kein Kauf nötig). Falls die USt im Preis enthalten ist, sinkt der EU-Erlös bei 34,95 EUR um ca. 1,83 EUR (0,8 × 2,29 EUR USt-Anteil) – sofern Lulu den Erlös netto rechnet; auch das ist unbestätigt.

## 3. Lulu Direct (eigener Shop) im Vergleich

Mehrerlös gegenüber Bookstore bei 39,95 USD: +1,15 USD; bei 49,95 USD: +2,86 USD (nach angenommener Zahlungsgebühr 2,9 % + 0,30, **A**). Dagegen stehen ein monatliches Shop-Abo (Betrag nicht verifiziert) und Händlerpflichten. Bei einer angenommenen Grundgebühr von X pro Monat lohnt Direct erst ab X / 1,15 Verkäufen/Monat (bei 39,95 USD) – bei einem typischen Einstiegsabo im mittleren zweistelligen Bereich sind das **mehrere Dutzend Verkäufe pro Monat**. Für den Start nicht sinnvoll.

## 4. Fixkosten und Break-even (Bookstore)

| Posten | Betrag | Status |
|---|---|---|
| Probedruck 1× Std B&W nach DE (Mail) | 13,74 + 6,19 = 19,93 EUR (+ ggf. USt) | F (Druck, Versand) |
| Optional 2. Probedruck Premium B&W | 15,98 + 6,19 = 22,17 EUR | F |
| ISBN | im Bookstore nicht nötig (F); Preis MVB nicht verifiziert | O |
| Lulu-Konto, Projekt, Listung | 0 | F (keine Gebühr genannt; Distribution-Fee 4,99 EUR fällt nur bei Retail an) |
| Website/Domain | Agent 01 | – |

Break-even der Startkosten (2 Proofs ≈ 42 EUR): **3 Verkäufe** in DE bei 34,95 EUR oder 3 in den USA bei 39,95 USD. Werbekosten: **0 bis G4** (Masterplan). Wer später Anzeigen testet: maximal tragbare Kosten pro Verkauf = Erlös pro Exemplar (≈ 16–18 USD), realistisch Ziel ≤ 50 % davon. Für ein Nischenbuch mit 45 USD Endpreis ist das ambitioniert – keine Paid Ads ohne Conversion-Daten aus organischem Traffic.

## 5. Wettbewerb (Abruf 05.12.2026, Quellen in `source-register.md`)

| Ausgabe | Format | Seiten | Preis | Anmerkung |
|---|---|---|---|---|
| Martino Fine Books 2020, ISBN 9781684224494 | Paperback 6.14×9.21 | 156 | 8,01 USD (Sale) | ausdrücklich „Reprint of the 1889 Edition“ = Faksimile-Konkurrent |
| Cambridge Library Collection (CUP) 2012, ISBN 9781108044219 | Paperback | 148 | 25,00 USD | Universitätsverlag, Reprint-Reihe |
| Weiser Books 2016, ISBN 9781578636082 | Paperback ca. 6.9×9.9 | 160 | 24,95 USD | stärkste Marke im Okkult-Segment |
| Dover, ISBN 9780486468815 | Paperback | k. A. | 11,99 USD | Massenmarkt |
| Mockingbird Press 2016, ISBN 9780998136448 | **Hardcover** | 146 | Preis nicht ermittelt | direkter Hardcover-Konkurrent |
| Unbekannter Verlag (Bild-ISBN 9781916923416) | **Hardcover** 6×9 | 110 | 49,59 USD | POD-Hardcover |
| Wellcome Collection / Internet Archive Scan b24884431 | PDF | – | **kostenlos** | genau unsere Quelle, frei herunterladbar |
| Originalausgabe 1889 (Antiquariat) | Hardcover | – | hochpreisig, nicht relevant | – |

**Einordnung (schonungslos):** Inhaltlich identische Texte gibt es ab 8 USD, eine Faksimile-Reprint-Ausgabe eines Universitätsverlags für 25 USD, und unsere Vorlage kostenlos online. Unser Produkt rechtfertigt den Aufpreis nur durch (1) Hardcover in Originalgröße, (2) sichtbar bessere Wiedergabe der Tafeln und Pentakel, (3) Gestaltung/Marke. Das muss auf der Website mit Vorher/Nachher-Ausschnitten **belegt** werden – „restored“ als Behauptung reicht nicht und darf ohne Audit von Agent 03 nicht behauptet werden.

## 6. Preisempfehlung

**Start: 39,95 USD · 34,95 EUR · 29,99 GBP** (Std B&W; bei Premium B&W gleich lassen und geringere Marge akzeptieren).

- 49,95 USD führt zu ca. 56 USD Endpreis inkl. Versand plus Steuer – das Doppelte des CUP-Faksimiles. Ohne Markenbekanntheit, Rezensionen oder Amazon-Präsenz zu hoch für den Erstkontakt.
- 29,95 USD bringt nur 10,06 USD und signalisiert „Billig-Reprint“; die Spanne zu Martino/Dover wird man über Preis nie gewinnen.
- 39,95 USD liefert 18,06 USD Erlös, bleibt unter der psychologischen 40er-Marke und lässt Raum für eine spätere limitierte/differenzierte Ausgabe darüber.
- EUR/GBP manuell setzen, nicht Lulus Umrechnung (31,60 EUR / 31,49 GBP) übernehmen: 34,95 EUR deckt eine eventuell aufgeschlagene USt und den längeren Versand besser ab, 29,99 GBP ist der UK-übliche Preispunkt.

## 7. Nachfrage-Testplan (ohne Paid Ads)

1. Website-Produktseite live (G4), Link zum Lulu Bookstore, Klicks auf den Kaufbutton zählen (Agent 01).
2. Organische Kanäle: 3–5 relevante Communities/Foren, eigene Social-Posts mit echten Vorher/Nachher-Ausschnitten, Kontakt zu 5–10 Esoterik-/Antiquariats-Bloggern (Rezensionsexemplar nur nach Freigabe, Kosten je ca. 20 EUR).
3. Messung über 60 Tage: Seitenbesuche → Klicks auf Lulu → tatsächliche Verkäufe laut Lulu-Bericht (Klick ≠ Kauf).
4. Entscheidungsschwellen (Vorschlag, vom Eigentümer festzulegen): < 5 Verkäufe in 60 Tagen trotz > 500 qualifizierten Besuchen → Problem ist Angebot/Preis, nicht Traffic → differenzierte Ausgabe oder Preis prüfen. < 500 Besuche → Problem ist Reichweite → kein Preis-Experiment, sondern Kanal/Marketing.
5. Preisänderung höchstens einmal pro 60-Tage-Fenster, sonst sind Daten nicht auswertbar.
