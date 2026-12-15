# CarPark24 Bauplan der Vorschau

Stand: 15.12.2026. Fundament, Startseite und Händler-Dashboard (Opus) sowie Sprint 1 (W2, W3, B1, B2) und Sprint 2 (K1 bis K6, H2, H3, Sonnet) sind fertig. Alle übrigen Seiten werden nach diesem Plan gebaut.
Jede Seite hat eine ID, die auch im Kommentar der Platzhalterdatei steht. Status: ✅ fertig, 🔨 in Arbeit, ⬜ offen.

## Reihenfolge (Sprints)

| Sprint | Inhalt | IDs |
|---|---|---|
| 1 | Kernablauf Verkäufer | W2, W3, B1, B2 |
| 2 | Verkäuferkonto und Lead-Bearbeitung | K1 bis K6, H2, H3 |
| 3 | Händler-Werkzeuge | H4 bis H11 |
| 4 | Administration | A1 bis A13 |
| 5 | Inhaltsseiten und Konten | W4 bis W8, B3 bis B9 |
| 6 | Bilder einbinden, Feinschliff, Gesamtprüfung, Lastenheft | alle |

Nach jedem Sprint: `npm run build`, Screenshots Desktop und Mobil, commit, push, Status hier aktualisieren.

## Gemeinsame Bausteine, die beim Bauen entstehen sollen

- `components/portal/Postfach.tsx`: Chat-Ansicht (Liste links, Verlauf rechts, Eingabe unten). Genutzt von K5, H6. Nutzt `sendeNachricht`, `markiereGelesen`.
- `components/portal/LeadAnsicht.tsx`: Lead-Detail (Fahrzeugdaten, Fotos, Verkäufer, Schätzung, Angebote, Notizen, Verlauf-Timeline). Genutzt von H3 und A3 mit unterschiedlichen Aktionen.
- `components/portal/Tabelle.tsx`: sortierbare Tabelle mit Suche und Filterchips. Genutzt in H2, H7, A2, A6, A8, A9, A10.
- `components/portal/StatusBadge.tsx`: Lead- und Inseratstatus als farbiges Badge (neu=brand, zugewiesen=info, kontaktiert/besichtigung=neutral, angebot=signal, angekauft/vermittelt=success, verloren=danger).
- `components/fahrzeug/FilterLeiste.tsx`: Filter der Börse (B1), auch für Händlerprofil (B5).

---

## Website (dunkel)

### W1 Startseite ✅
Hero mit Schnellbewertung, Markenlaufband, drei Wege, Ablauf mit Vorhangbild, gegenläufige Schrift, Neu im Park, Zahlen, Händler-Teaser, Stimmen, FAQ.

### W2 Auto verkaufen (Ankauf-Funnel) ✅ `pages/public/Verkaufen.tsx`
Das Herzstück. Mehrstufiges Formular, dunkel, links Schritte, rechts Live-Zusammenfassung mit Preisspanne (`schaetzePreis`, bei Änderung mit `CountUp` neu hochzählen).
Query-Parameter aus der Schnellbewertung vorbelegen: `marke`, `modell`, `jahr`, `km`, `wunsch`.
1. **Fahrzeug:** Marke, Modell (`MARKEN`, `modelleVon`), Variante (frei), Erstzulassung Monat/Jahr, Kilometer, Kraftstoff, Getriebe, Leistung (optional), Farbe.
2. **Zustand:** Kachelwahl Zustand (sehr gut, gut, gebraucht, reparaturbedürftig), unfallfrei ja/nein, Scheckheft ja/nein, Vorbesitzer, HU bis, Mängel (Textfeld, nur wenn nicht "sehr gut"), Ausstattung als Chips.
3. **Fotos:** Drag-and-drop Upload bis 15 Bilder, Vorschau-Raster mit Entfernen, Hinweisgrafik welche Perspektiven (vorne, hinten, Seite, Innenraum, Tacho, Schäden). In der Vorschau: Dateien per `URL.createObjectURL` anzeigen, im Lead als leere Liste speichern (kein Server).
4. **Wunsch:** Kachelwahl Sofortverkauf, Vermittlung, Selbst inserieren (bei "inserieren" Hinweis und Weiterleitung nach B6 mit übernommenen Daten), optional Preisvorstellung.
5. **Kontakt und Termin:** Name, E-Mail, Telefon, PLZ, Ort, Wunschtermin (3 Kacheln mit nächsten Werktagen, je Vormittag/Nachmittag), Checkbox Datenschutz und Weitergabe an Partnerhändler (Pflicht, eigener Text, wichtig für DSGVO).
Absenden: `erstelleLead()`, dann `navigate('/verkaufen/danke/' + lead.id)`.
Motion: Schrittwechsel horizontal mit Unschärfe, Fortschrittsbalken oben, Zusammenfassung sticky. Mobil: Zusammenfassung als einklappbare Leiste unten.

### W3 Danke-Seite ✅ `pages/public/VerkaufenDanke.tsx`
Lead per ID laden. Große Bestätigung mit Vorgangsnummer, Preisspanne, an wen verteilt (Händlername, Badge "Eigener Ankauf" oder "Partner"), Zeitleiste "Was passiert jetzt" (Anruf in 2 Std., Besichtigung, Angebot, Auszahlung). CTA "Konto anlegen, um Angebote online zu sehen" (B8) und "Als Thomas ansehen" (Demo-Rollenwechsel zu privat, dann K3).

### W4 So funktioniert's ⬜
Seitenkopf, drei Wege ausführlich (Sofortverkauf, Vermittlung, Inserat) als große abwechselnde Abschnitte mit `CurtainImage`, Vergleichstabelle der drei Wege (Dauer, Preis, Aufwand, Kosten), Ablauf-Zeitleiste mit Scroll-Fortschritt, FAQ, CTA.

### W5 Für Händler ⬜
Hero "Mehr Ankäufe. Weniger Suche.", Vorteile als TiltCards (geprüfte Leads, Exklusivgebiet, Pipeline, Abrechnung), Screenshot-Mockup des Händlerportals (echte Komponente verkleinert oder Bild), So funktioniert die Lead-Verteilung (Grafik: Lead, Regeln, Händler, Annahmefrist), Pakete (aus `db.pakete` zielgruppe haendler, Preise mit `CountUp`), Händlerstimmen, CTA "Partner werden" (B9).

### W6 Preise ⬜
Umschalter Privat / Händler (Tabs). Paketkarten aus `db.pakete`, hervorgehobenes Paket mit Glow, Preise groß mit `CountUp`, Feature-Vergleichstabelle, FAQ zu Kosten. Klar kommunizieren: Verkauf an CarPark24 ist für Privat kostenlos.

### W7 Über uns ⬜
Geschichte (Händler aus München mit eigenem Ankauf, daraus Plattform), Werte, Zahlen mit `CountUp`, Team-Platzhalter (Initialen-Avatare, keine Fotos echter Personen), `ScrollText`.

### W8 Kontakt ⬜
Seitenkopf, Karten für Telefon, WhatsApp, E-Mail, Standort mit Öffnungszeiten, stilisierte Karte (SVG oder statisches Muster, kein Google-Maps-Embed wegen DSGVO). Das Formular kommt automatisch aus dem Layout.

### W9 Rechtliches ✅ (Platzhaltertexte)

---

## Börse (hell)

### B1 Fahrzeugbörse ✅ `pages/boerse/Boerse.tsx`
Seitenkopf hell kompakt mit großer Suchleiste. Links Filter (Desktop sticky, mobil als Bottom-Sheet): Kategorie (Pkw, Transporter, Wohnmobil, Motorrad), Marke, Modell, Preis von/bis (Slider), Erstzulassung ab, Kilometer bis, Kraftstoff (Chips), Getriebe, Anbieter (Händler/Privat), Umkreis um PLZ (`entfernungKm`), nur unfallfrei, MwSt. ausweisbar. Filter im Query-String halten (teilbar).
Rechts: Trefferzahl mit `CountUp`, Sortierung (Empfohlen = Top zuerst, Preis auf/ab, km, Neueste, Entfernung), Ansicht Raster/Liste, `FahrzeugKarte`. Aktive Filter als entfernbare Chips. "Suche speichern" (Toast). Leerzustand mit Vorschlag Filter zurücksetzen.

### B2 Fahrzeugdetail ✅ `pages/boerse/FahrzeugDetail.tsx`
`zaehleAufruf` beim Öffnen. Galerie groß mit Thumbnails, Klick öffnet `Lightbox`. Titel, Preis groß, Badges. Eckdaten-Raster (EZ, km, Leistung, Kraftstoff, Getriebe, Farbe, Vorbesitzer, HU, Türen, Sitze, Verbrauch, CO2). Ausstattung als Chips mit "alle anzeigen". Beschreibung. Rechts sticky: Anbieterkarte (Händler mit Badge, Bewertung, verifiziert, Link B5; Privat mit Initialen), Buttons Anrufen, WhatsApp, Nachricht (Modal, `starteKonversation`, verlangt Anmeldung: sonst Hinweis mit Demo-Rollenwechsel), Merken, Teilen (Link kopieren).
Finanzierungsrechner (Anzahlung, Laufzeit, Zins fix 5,99 % Demo, Monatsrate live; Hinweis "Beispielrechnung, kein Angebot"). Inzahlungnahme-Teaser "Dein Auto in Zahlung geben" mit Link W2. Ähnliche Fahrzeuge (gleiche Kategorie, Preis ±30 %). Inserats-ID, Aufrufe, "Inserat melden" (Modal).

### B3 Merkliste ⬜
Gemerkte Fahrzeuge (`db.merkliste[merkKey]`), Vergleichsmodus: bis 3 auswählen und Tabelle nebeneinander. Leerzustand mit Link zur Börse.

### B4 Händlerverzeichnis ⬜
Suche nach Ort/PLZ, Filter Schwerpunkt, Karten mit `HaendlerBadge`, Bewertung, Anzahl Fahrzeuge, Entfernung, verifiziert. Stilisierte Karte mit Punkten (SVG, Koordinaten aus Daten auf eine Fläche projiziert).

### B5 Händlerprofil ⬜
Kopf mit Badge, Firma, Bewertung, Adresse, Öffnungszeiten, Kontakt. Tabs: Fahrzeuge (Raster), Über uns, Bewertungen (Demo-Bewertungen generieren, klar als Beispiel), Standort.

### B6 Inserat erstellen ⬜
Wenn nicht angemeldet: Hinweis plus Demo-Wechsel zu privat. **KI-Assistent** oben: Freitextfeld "Beschreibe dein Auto in einem Satz" (z. B. "BMW 320d Touring 2019 95.000 km Automatik schwarz"), Button "Mit KI ausfüllen": simuliert (Regex-Parser für Marke, Modell, Jahr, km, Getriebe, Farbe, Kraftstoff, mit Tipp-Animation) und erzeugt eine Beschreibung aus Vorlage. Darunter das vollständige Formular (wie W2 Schritt 1 und 2 plus Preis, Preistyp, Fotos, Beschreibung). Paketwahl Basis/Highlight/Top (aus `db.pakete`). Absenden: `erstelleFahrzeug` mit `status: 'pruefung'` (Moderation A9), Erfolgsseite mit Link K4.

### B7 Login ⬜
Zwei Spalten: links Formular (E-Mail, Passwort, "Mit Google anmelden" mit `GoogleIcon`, nur Demo), rechts **Demo-Zugänge** als Karten (Privat, Händler Eigenankauf, Händler Partner, Admin), Klick meldet an (`anmelden`) und leitet zur Rollen-Startseite.

### B8 Registrieren ⬜
Privatkonto: Name, E-Mail, Passwort mit Stärkeanzeige, PLZ, Einwilligungen. `registriereNutzer`, danach anmelden und zu K1.

### B9 Händler werden ⬜
Mehrstufig: Firma, Ansprechpartner, Adresse, Gewerbenachweis-Upload (Demo), Schwerpunkte, Einzugsgebiet (Slider km), Paketwahl, AGB. `registriereHaendler` (Status "pruefung"), Bestätigung "Wir prüfen deine Unterlagen" (taucht in A6 auf).

---

## Verkäuferkonto (Rolle privat, Demo: Thomas Berger)

### K1 Übersicht ✅
Begrüßung, Karten: offene Verkaufsanfragen mit Status, **offenes Angebot hervorgehoben** (CP-24-1099, 14.800 €) mit Annehmen/Ablehnen, eigene Inserate mit Aufrufen/Merkungen/Anfragen, ungelesene Nachrichten, Merkliste-Teaser.

### K2 Verkaufsanfragen ✅
Liste der Leads mit `verkaeufer.nutzerId === nutzerId`, Status-Stepper je Anfrage (Eingang, Kontakt, Besichtigung, Angebot, Verkauft).

### K3 Anfrage-Detail ✅
Fahrzeugdaten, Fotos, Preisspanne, zuständiger Händler mit Kontakt, Angebotskarte groß (Betrag `CountUp`, gültig bis mit Countdown, Nachricht des Händlers) mit `beantworteAngebot`, Verlauf-Timeline, Termin.

### K4 Meine Inserate ✅
Inserate des Nutzers mit Status-Tabs (aktiv, Entwurf, in Prüfung, verkauft). Aktionen: bearbeiten (öffnet B6 vorbefüllt oder Modal), pausieren, als verkauft markieren, Top-Inserat buchen (Modal mit Paketen, Demo-Zahlung "Bezahlen mit PayPal/Karte" als Hinweis "in der Vorschau ohne Zahlung"). Statistik je Inserat (Aufrufe, Merkungen, Anfragen).

### K5 Nachrichten ✅ `Postfach`-Komponente.

### K6 Profil ✅
Persönliche Daten, Benachrichtigungen (E-Mail, Push, WhatsApp), Passwort, Konto löschen (Modal mit Bestätigung, nur Toast).

---

## Händlerportal (Rolle haendler, Demo: Daniel Roth, CarPark24 Ankaufzentrum, oder Stefan Huber, Autohaus Isartal)

### H1 Dashboard ✅

### H2 Ankauf-Leads ✅
Tabs: Zur Annahme (zugewiesen), In Bearbeitung (kontaktiert, besichtigung, angebot), Abgeschlossen (angekauft, vermittelt), Verloren. Tabelle oder Karten: Foto, Fahrzeug, EZ, km, Ort plus Entfernung, Wunsch, Schätzung, Eingang (relativ), **Annahmefrist-Countdown** für "zugewiesen" (aus `zugewiesenAm` + Regel-Frist). Schnellaktionen Annehmen/Ablehnen (wie Dashboard).

### H3 Lead-Detail ✅ `LeadAnsicht`
Aktionen: Status setzen (Stepper klickbar), Verkäufer anrufen/WhatsApp, Termin planen (Modal, `erstelleTermin`), **Angebot abgeben** (Modal mit Betrag, Vorschlag aus Schätzung, Gültigkeit, Nachricht, `gibAngebot`), Als angekauft markieren (Modal Ankaufpreis, `setzeLeadStatus` mit `ankaufpreis`), Verloren (Grund wählen), Notiz hinzufügen. Hinweis zur Erfolgsprovision bei Partnern. Button "Als Inserat übernehmen" nach Ankauf (erstellt Fahrzeug mit `quelle: 'ankauf'`).

### H4 Pipeline ⬜
Kanban mit Spalten Zugewiesen, Kontaktiert, Besichtigung, Angebot, Angekauft. Karten per Drag and Drop verschieben (framer-motion `Reorder` oder Pointer-Events), `setzeLeadStatus` beim Ablegen. Spaltenkopf mit Anzahl und Summe der Schätzungen.

### H5 Termine ⬜
Wochenkalender (7 Spalten, 8 bis 20 Uhr), Termine als farbige Blöcke nach Typ, Klick öffnet Details mit Bestätigen/Erledigt/Absagen (`aktualisiereTermin`), "Termin anlegen" Modal. Mobil: Tagesliste.

### H6 Nachrichten ⬜ `Postfach`.

### H7 Bestand ⬜
Tabelle der eigenen Fahrzeuge (`fahrzeugeVonHaendler`): Foto, Titel, Preis, Standtage, Aufrufe, Anfragen, Status, Promotion. Aktionen: bearbeiten (H8), hervorheben, verkauft, deaktivieren. Kontingent-Anzeige laut Paket. Button "Bestand importieren" (Modal: CSV-Upload oder Schnittstelle mobile.de/AutoScout24 als "kommt in Stufe 2").

### H8 Inserat bearbeiten ⬜
Formular wie B6 ohne KI-Kopf, für `:id` = "neu" leer. Speichern via `erstelleFahrzeug`/`aktualisiereFahrzeug`.

### H9 Abrechnung ⬜
Provisionen und Abos des Händlers (`db.provisionen`), Summen offen/abgerechnet/bezahlt, Rechnungen als Liste mit "PDF ansehen" (Modal mit gestalteter Rechnungsvorschau, Kopf CarPark24, Positionen, MwSt. 19 %).

### H10 Paket ⬜
Aktuelles Paket, Verbrauch (Inserate, Leads), Vergleich der Händlerpakete, Upgrade/Downgrade (Modal, Toast).

### H11 Einstellungen ⬜
Firmenprofil, Öffnungszeiten, Einzugsgebiet (Slider km mit stilisierter Karte), Lead-Filter (Marken, Preisbereich, max. Alter, Leads pro Monat), Team (Mitarbeiter einladen, Rollen Inhaber/Einkäufer), Benachrichtigungen (E-Mail, Push, WhatsApp), Schnittstellen (API-Schlüssel anzeigen, Demo).

---

## Administration (Rolle admin)

### A1 Cockpit ⬜
Kennzahlen: Leads heute/30 Tage, Leads im Pool (status neu), Abschlussquote gesamt, Provisionsumsatz offen, aktive Händler, aktive Inserate, Inserate in Prüfung. Diagramme: Leads pro Tag (Area), Leads nach Quelle (Balken), Funnel Eingang bis Ankauf (Trichter), Top-Händler nach Abschlüssen. Liste "Braucht Aufmerksamkeit": Leads im Pool, abgelaufene Annahmefristen, Händler in Prüfung, Inserate in Prüfung.

### A2 Alle Leads ⬜
Tabelle aller Leads mit Filter (Status, Händler, Quelle, Wunsch, Zeitraum), Suche, Massenaktion "automatisch verteilen". Pool-Ansicht zuerst.

### A3 Lead-Detail ⬜ `LeadAnsicht`
Plus: **Verteilungs-Simulation** (`findeHaendler` zeigt die Begründung Regel für Regel), manuell zuweisen (Auswahl Händler mit Entfernung und Auslastung), zurück in den Pool, Lead stornieren.

### A4 Lead-Verteilung ⬜
Regeln (`db.verteilregeln`) als sortierbare Liste (Priorität per Drag), je Regel: aktiv-Schalter, Modus, Kriterien, Händler, Annahmefrist. Bearbeiten im Modal (`speichereRegel`). Rechts: **Testfeld** (Fahrzeug und PLZ eingeben, Ergebnis der Verteilung live anzeigen). Erklärgrafik zum Ablauf.

### A5 Statistiken ⬜
Zeitraumwahl, Umsatz (Provisionen, Abos, Promotions), Leads nach Quelle und Kosten pro Lead (Demo-Werbekosten), Conversion je Schritt, Durchschnittlicher Ankaufpreis, Standzeit Inserate, Händlerranking. Export CSV (echter Download aus den Daten).

### A6 Händler ⬜
Tabelle mit Status, Paket, Leads 30 Tage, Quote, Bewertung. Händler in Prüfung oben mit Freischalten/Ablehnen. Klick öffnet A7.

### A7 Händler-Detail ⬜
Stammdaten, Paket ändern, Einzugsgebiet, Status (aktiv, pausiert, gesperrt), Leads und Quote, Provisionen, Notizen, Dokumente (Gewerbenachweis Demo).

### A8 Nutzer ⬜
Tabelle aller Nutzer mit Rolle, Status, Registrierung, letzter Login. Aktionen sperren/entsperren, Rolle ändern, "Als Nutzer ansehen" (Demo-Rollenwechsel).

### A9 Inserate prüfen ⬜
Warteschlange `status === 'pruefung'`, Karte mit allen Daten und **automatischen Warnhinweisen** (Preis weit unter Schätzung, Text mit "Vorkasse", "Ausland", keine Fotos). Freigeben (`aktualisiereFahrzeug` status aktiv) oder Ablehnen mit Grund. Darunter alle Inserate mit Filter.

### A10 Provisionen und Rechnungen ⬜
Alle Provisionen, Filter Händler/Status/Art, Summen, Aktionen abrechnen/als bezahlt markieren (`setzeProvisionStatus`), Monatsabrechnung erzeugen (Modal mit Vorschau je Händler).

### A11 Pakete und Preise ⬜
Paketkarten bearbeiten (Preis, Kontingente, Erfolgsprovision, Features, aktiv) via `speicherePaket`. Live-Vorschau wie auf W6.

### A12 Einstellungen ⬜
`db.einstellungen`: Standardradius, Annahmefrist, automatische Freigabe von Inseraten, Privatinserate kostenlos. E-Mail-Vorlagen (Liste mit Vorschau: Lead-Eingang, Angebot, Zuweisung). Rechtstexte-Links.

### A13 Protokoll ⬜
`db.protokoll` als Zeitleiste mit Filter nach Nutzer und Aktion.
