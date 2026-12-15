# CarPark24 Architektur und Geschäftslogik

Grundlage für das spätere Lastenheft. Die Vorschau bildet das Zielsystem fachlich vollständig ab, technisch läuft sie ohne Server (Daten im Browser).

## 1. Geschäftsmodell

**Erkenntnis aus der Wiveda-Analyse (Stand 15.12.2026):** Wiveda ist heute vor allem ein Gebrauchtwagenmarkt mit rund 40.900 Inseraten, Sofortverkauf über Ankaufstationen und Händlerverzeichnis. Inserieren und Sofortverkauf werden auf der Startseite als kostenlos beworben. Die Provisionstabelle aus der früheren Recherche (1.199 € bis 2.999 € für Privatverkäufer) ist dort nicht mehr sichtbar und muss vor jeder Planung anhand der aktuellen AGB geprüft werden.

**Ableitung für CarPark24:** Privatverkäufer zahlen nichts für Ankauf und Basis-Inserat. Geld kommt aus drei Quellen:

| Quelle | Wer zahlt | Demo-Werte |
|---|---|---|
| Eigener Handel (Kernstück, Stufe 1) | Marge aus An- und Verkauf durch den Partner-Händler | Rohertrag je Fahrzeug, Annahme 1.000 bis 1.500 € |
| Händlerpakete | Partnerhändler monatlich | Start 49 €, Pro 149 €, Premium 349 € |
| Erfolgsprovision | Partnerhändler je angekauftem Lead | 149 € / 99 € / 69 € je nach Paket |
| Promotions | Privatverkäufer optional | Highlight 4,90 €, Top-Inserat 9,90 € |

Alle Preise sind Platzhalter und müssen mit dem Händler und am Markt validiert werden.

**Strategie:** Stufe 1 startet als Ankaufkanal für den eigenen Handel (Regel "Eigenankauf zuerst"). Leads, die der Eigenbetrieb nicht will (Segment, Entfernung, Wert), gehen ins Partnernetzwerk und erzeugen Provisionsumsatz statt verloren zu gehen. Die Börse (Stufe 2) bringt Reichweite und Händler-Abos.

## 2. Zielarchitektur (Empfehlung, Entscheidung im Lastenheft)

Ein durchgehender TypeScript-Stack statt WordPress plus separatem Backend. Gründe: die Vorschau-Komponenten sind direkt weiterverwendbar, KI-gestützte Entwicklung funktioniert in einer Sprache am zuverlässigsten, eine Codebasis statt zwei.

| Bereich | Empfehlung | Alternative |
|---|---|---|
| Frontend und Website | Next.js (React, TypeScript, Tailwind), SSR für SEO der Börse | Vite-SPA plus separates SEO-Rendering |
| Datenbank | PostgreSQL (z. B. Supabase, Region Frankfurt) | Eigener Postgres bei Hetzner |
| Backend-Logik | Next.js Route Handlers/Server Actions, Hintergrundjobs für Annahmefristen | Laravel |
| Anmeldung und Rechte | Supabase Auth oder Auth.js, Row Level Security in Postgres | Eigene Sessions |
| Bilder | Objektspeicher (Supabase Storage oder S3, EU) plus Bild-CDN | Cloudinary |
| E-Mail und Benachrichtigungen | Transaktionsmail-Dienst mit EU-Hosting (z. B. Brevo, Postmark) | SMTP |
| Zahlungen | Stripe Billing für Abos und Promotions | Mollie |
| Rechnungen | Buchhaltungs-API (z. B. lexoffice oder sevDesk) | Eigene PDF-Erzeugung |
| Karten | OpenStreetMap mit Leaflet oder MapLibre (DSGVO-freundlich) | Google Maps nur mit Einwilligung |
| Fahrzeugbewertung | Zuerst eigene Ankaufsdaten plus Händlerwissen, später Bewertungs-API (DAT, Schwacke; Kosten klären) | Nur manuelle Angebote |
| Hosting | Vercel (EU-Region) oder Docker auf Hetzner | Coolify auf eigenem Server |

**Marketing-Seiten:** Direkt in Next.js. WordPress ist nicht nötig. Falls Inhalte ohne Entwickler gepflegt werden sollen: Headless CMS (z. B. Payload oder Sanity) für Ratgeber und Landingpages.

**Was aus dem YouTube-Video übernommen wird (WordPress, Classified Listing Pro):** nur Funktionsideen: Kategorien mit eigenen Formularfeldern, Filter aus Formularfeldern, Verkäuferkonten mit eigenem Bereich, Moderation, Premium-Inserate, Händler-Mitgliedschaften, KI-Formular-Assistent, Steuerung per KI über eine Schnittstelle (MCP). Letzteres ist auch für CarPark24 sinnvoll: eine Admin-API, über die Claude Kategorien, Inserate und Regeln pflegen kann.

## 3. Datenmodell

Die Tabellen entsprechen `src/data/types.ts`:

- `nutzer` (Rolle privat, haendler, admin; Händler-Mitarbeiter verweisen auf `haendler`)
- `haendler` (Stammdaten, Status, Paket, Einzugsgebiet, Schwerpunkte, Eigenbetrieb ja/nein)
- `fahrzeuge` (Inserate; Anbieter Händler oder Privat; Status; Promotion)
- `leads` (Ankauf- und Vermittlungsanfragen) mit `angebote`, `notizen`, `ereignisse` als eigene Tabellen
- `termine`, `provisionen`, `pakete`, `verteilregeln`, `konversationen` mit `nachrichten`, `merkliste`, `protokoll`, `einstellungen`

Ergänzungen für Produktion: `dokumente` (Gewerbenachweis, Fahrzeugschein), `einwilligungen` (Zeitpunkt, Text-Version), `rechnungen`, `zahlungen`, `bewertungen`, `gespeicherte_suchen`, `kategorien_felder` (eigene Felder je Kategorie wie im Video).

## 4. Rollen und Rechte

| Aktion | Besucher | Privat | Händler | Admin |
|---|---|---|---|---|
| Börse durchsuchen, Merkliste | ✓ | ✓ | ✓ | ✓ |
| Ankauf anfragen | ✓ | ✓ | | |
| Inserat erstellen | | ✓ (Basis kostenlos) | ✓ (laut Paket) | ✓ |
| Angebote ansehen und annehmen | | eigene Leads | | ✓ |
| Leads sehen | | eigene | nur zugewiesene | alle |
| Verkäuferdaten sehen | | | erst nach Annahme des Leads | alle |
| Angebote abgeben, Termine | | | zugewiesene Leads | ✓ |
| Leads zuweisen, Regeln, Pakete | | | | ✓ |
| Händler freischalten, Inserate moderieren | | | | ✓ |

Wichtig: Kontaktdaten des Verkäufers erst nach Annahme durch den Händler freigeben (Datensparsamkeit, verhindert Lead-Abgreifen ohne Bezahlung).

## 5. Kernprozesse

**Lead-Lebenszyklus:** neu → zugewiesen → kontaktiert → besichtigung → angebot → angekauft oder vermittelt; jederzeit → verloren (mit Grund). Nicht angenommene Leads gehen nach Ablauf der Annahmefrist an die nächste passende Regel (Hintergrundjob).

**Verteilung (`src/api/verteilung.ts`):** aktive Regeln nach Priorität; erste passende Regel gewinnt. Modi: eigenankauf-zuerst, exklusiv, naechster-haendler, rundlauf (wenigste Leads in 30 Tagen). Kriterien: Wunsch, Marke, Kraftstoff, Wertspanne, Alter, Radius.

**Angebot:** Händler gibt Angebot mit Gültigkeit ab, Verkäufer nimmt im Konto an oder lehnt ab. Bei Annahme Terminbestätigung, Kaufvertrag (Vorlage), Auszahlung bei Übergabe.

**Abrechnung:** Erfolgsprovision entsteht automatisch beim Status angekauft oder vermittelt eines Partner-Leads. Monatlicher Lauf: Abo plus Provisionen je Händler als Rechnung.

**Moderation:** Privatinserate gehen in Prüfung. Automatische Warnsignale: Preis deutlich unter Schätzung, Stichworte wie Vorkasse oder Ausland, fehlende Fotos.

## 6. Recht und Datenschutz (fachlich prüfen lassen, keine Rechtsberatung)

- **DSGVO:** ausdrückliche Einwilligung zur Weitergabe an Partnerhändler im Ankaufformular, Auftragsverarbeitungsverträge mit allen Diensten, Löschkonzept für Leads, EU-Hosting, Cookie-Einwilligung nur wenn Tracking.
- **Plattformpflichten:** Online-Marktplatz mit gewerblichen Anbietern: Pflichten aus dem Digital Services Act (u. a. Meldewege für rechtswidrige Inhalte, Nachverfolgbarkeit von Händlern) und P2B-Verordnung (Transparenz des Rankings, z. B. Top-Inserate kennzeichnen) prüfen.
- **Preisangaben:** Endpreise inkl. MwSt. gegenüber Verbrauchern, Kennzeichnung bezahlter Platzierungen.
- **Vermittlung:** Vertragspartner des Verkäufers ist beim Sofortverkauf der ankaufende Händler, nicht die Plattform. Rollen in AGB klar trennen. Keine Finanzierungsvermittlung ohne Erlaubnis; der Rechner bleibt eine Beispielrechnung.
- **Name und Marke:** "CarPark24" vor Start beim DPMA und EUIPO prüfen, Domains sichern. Es existiert bereits eine Domain carparking24.com (Stand Recherche), die Nähe zu Parkplatz-Angeboten kann die Auffindbarkeit erschweren.
- **Wettbewerbsrecht:** keine Übernahme von Texten, Bildern oder Gestaltung von Wiveda oder anderen.

## 7. Risiken

1. **Henne-Ei-Problem der Börse:** ohne Inserate keine Käufer, ohne Käufer keine Inserate. Gegenmittel: mit Ankauf starten, Bestand des Partners und weniger Händler importieren, regional fokussieren.
2. **Kosten pro Lead:** Werbung auf "Auto verkaufen" ist hart umkämpft. Vor dem Bau einen Test mit einer einfachen Landingpage und kleinem Budget fahren und Kosten pro Lead und pro Ankauf messen.
3. **Wettbewerb:** große Ankäufer und die etablierten Börsen bieten ebenfalls Direktverkauf. Differenzierung: regional, persönlich, schnell, ehrliche Spanne.
4. **Bewertungsqualität:** zu hohe Schätzungen erzeugen Frust bei der Besichtigung. Spannen konservativ halten, mit echten Ankaufsdaten nachschärfen.
5. **Händlerakzeptanz:** Händler zahlen nur für gute Leads. Leadqualität (Fotos, Pflichtangaben, Telefonbestätigung) ist wichtiger als Menge.
6. **Markenlogos:** Die Vorschau zeigt Original-Logos der Fahrzeugmarken zur Kennzeichnung (wie bei großen Börsen üblich). Vor dem Livegang rechtlich prüfen lassen, dass die Nutzung rein beschreibend bleibt (keine Werbung mit den Marken, kein Eindruck einer Partnerschaft).

## 8. Weg in die Produktion

1. Vorschau fertigstellen und mit dem Händler durchklicken, Funktionsumfang Stufe 1 fixieren.
2. Lastenheft mit Aufwandsschätzung je Modul.
3. Marktest: Landingpage plus Ankaufformular (nur W2 mit E-Mail an den Händler) live schalten, 4 bis 6 Wochen messen.
4. Stufe 1 produktiv: Ankauf, Händlerportal für den Eigenbetrieb, Admin, E-Mails.
5. Netzwerk: weitere Händler, Verteilregeln, Abrechnung.
6. Stufe 2: Börse mit SEO, Privatinserate, Promotions, Schnittstellen.
