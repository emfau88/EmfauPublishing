# Rechtstext-Entwürfe — Status

Stand 05.12.2026. **Keine Rechtsberatung. Kein Text ist juristisch geprüft.** Alle Seiten zeigen einen sichtbaren Hinweis „Draft · not legally reviewed“ und sind `noindex`.

| Seite | Route | Grundlage | Platzhalter (vom Eigentümer zu füllen) |
|---|---|---|---|
| Legal notice (Impressum) | `/legal/imprint/` | § 5 DDG | Name, Anschrift, E-Mail, ggf. Telefon, USt-IdNr. (falls vorhanden), § 18 Abs. 2 MStV prüfen, VSBG-Erklärung |
| Privacy policy | `/legal/privacy/` | DSGVO Art. 13 | Name/Anschrift, Hoster (Empfehlung Cloudflare) mit Speicherdauer/DPA/Transfergrundlage, E-Mail-Provider |
| Terms & consumer information | `/legal/terms/` | Information, dass der Kauf auf lulu.com stattfindet | Vertragspartner des Käufers laut Lulu-Bedingungen (Agent 02: unbestätigt), GPSR-Angaben |
| Ordering & shipping | `/ordering/` | Information | EU-USt aufgeschlagen oder enthalten (Test-Warenkorb, Agent 02) |

## Abstimmung mit Agent 02

Übernommen aus `commerce/legal-tax-checklist.md`: Impressumspflicht (#6), Datenschutz (#7), GPSR-Herstellerangaben (#11), Verkäuferrolle bei Lulu offen (#8), UWG-Claims (#18). Die Website verarbeitet bewusst **keine** personenbezogenen Daten über die Server-Logs hinaus: keine Cookies, kein Formular, kein Tracking, keine eingebetteten Dienste. Das hält die Datenschutzerklärung kurz.

## Vor Veröffentlichung zwingend

1. Platzhalter füllen (keine privaten Daten an Agenten schicken; direkt in die Dateien `src/templates/info.mjs` oder über eine eigene Konfiguration).
2. Prüfung durch Fachperson oder einen geprüften Generator (z. B. eRecht24, IT-Recht Kanzlei; kostenpflichtig, nicht beauftragt).
3. Wenn Analytics aktiviert wird: Datenschutz Abschnitt 4 vorher anpassen.
