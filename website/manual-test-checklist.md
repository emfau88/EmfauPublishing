# Manuelle Tests, die noch ausstehen (Stand 06.12.2026)

Automatisch geprüft ist nur Chromium (Playwright) in fünf Breiten. Alles hier braucht einen Menschen mit echten Geräten. Bitte Ergebnis, Datum und Gerät eintragen. Ein „Nein“ reicht als Meldung, ich behebe es.

Testadresse: lokale Vorschau (`npm run preview`, siehe `README.md`) oder die geschützte Cloudflare-Vorschau.

## Geräte und Browser
| Nr. | Gerät / Browser | Geprüft am | Ergebnis |
|---|---|---|---|
| G1 | iPhone, Safari | | |
| G2 | Android-Telefon, Chrome | | |
| G3 | Windows, Chrome oder Edge | | |
| G4 | Windows oder Mac, Firefox | | |
| G5 | Mac oder iPad, Safari (falls vorhanden) | | |

## Auf jedem Gerät
| Nr. | Prüfung | Erwartet |
|---|---|---|
| 1 | Startseite öffnen | Buch steht leicht gedreht mit Buchblock rechts, kein Flackern, keine abgeschnittene Kante. Auf iPhone Safari besonders ansehen (3D-Darstellung). |
| 2 | Startseite, erster Bildschirm | Überschrift, ein Satz und der rote Knopf sind ohne Scrollen sichtbar. |
| 3 | Menü (nur Telefon) | „Menu“ öffnet und schließt, Links führen zur richtigen Seite. |
| 4 | Produktseite, Miniaturen antippen | Große Ansicht wechselt zur Seite, Antippen des Covers bringt das Buch zurück. |
| 5 | Produktseite, Seiten auf Grün | Blätter lassen sich seitlich wischen (Telefon), Antippen öffnet das große Bild, Zurück funktioniert. |
| 6 | Bestellleiste unten | Erscheint, sobald die Kaufbox aus dem Bild ist. Verschwindet, wenn eine Kaufbox sichtbar ist. Verdeckt keinen Text, den man gerade lesen will. |
| 7 | Bestellleiste auf dem iPhone | Liegt nicht unter der Safari-Leiste oder dem Home-Balken, Knopf ist antippbar. |
| 8 | Ganz nach unten scrollen | Letzte Zeile im Fuß ist lesbar, nichts liegt hinter der Leiste. |
| 9 | Landingpage `/go/key-of-solomon-1889/` | Preis ist ohne Scrollen sichtbar. |
| 10 | Aufklappbereiche „The record“ und Fragen | Öffnen und schließen, Text bricht sauber um. |
| 11 | Schrift | Überall dieselbe Serifenschrift, keine Ersatzschrift, Preise gut lesbar. |
| 12 | Telefon quer halten | Nichts überlappt, kein seitliches Scrollen der ganzen Seite. |
| 13 | Schrift im Browser auf 200 % vergrößern | Alles bleibt lesbar und bedienbar. |
| 14 | Kaufknopf (erst nach Freigabe des Links) | Führt zur richtigen Lulu-Seite, Titel und Preis stimmen mit der Website überein. |

## Einmalig
| Nr. | Prüfung | Erwartet |
|---|---|---|
| 15 | Nur Tastatur (Tab, Enter) am PC | Jede Funktion erreichbar, Fokus immer sichtbar, erster Tab ist „Skip to content“. |
| 16 | Screenreader (VoiceOver oder NVDA), Produktseite | Titel, Preis, Zustand des Kaufknopfs und Bildbeschreibungen werden sinnvoll vorgelesen. |
| 17 | Ausdruck der Produktseite (Druckvorschau) | Keine Leiste, kein Menü, Text vollständig. |
| 18 | Langsames Netz (Telefon, mobile Daten) | Seite ist in wenigen Sekunden benutzbar, Bilder springen nicht. |
| 19 | Cloudflare-Vorschau im privaten Fenster | Zeigt die Anmeldung, nicht die Seite. `/robots.txt` nach Anmeldung: `Disallow: /`. |
| 20 | Link in Messenger einfügen (erst nach Launch sinnvoll) | Vorschaubild und Titel erscheinen. Vor dem Launch erscheint wegen des Zugriffsschutzes nichts, das ist richtig. |

## Bekannte Grenzen der automatischen Tests
- Kein Safari, kein Firefox, kein echtes Telefon.
- Messwerte stammen vom lokalen Server, nicht aus einem echten Netz. Kein Lighthouse.
- Die Cloudflare-Schritte hat noch niemand durchgeklickt.
