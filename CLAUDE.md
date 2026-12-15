# CarPark24 Vorschau: Regeln für die KI

Interne Vorschau von **Webdesign Schinck** (Maxi) für eine Fahrzeugplattform nach dem Vorbild Wiveda:
eigener Fahrzeugankauf, Fahrzeugbörse und Händlernetzwerk. Noch kein Kunde, Partner ist ein befreundeter Fahrzeughändler.

- Live-Vorschau: https://webdesign-schinck.github.io/carpark24/
- Repo: https://github.com/Webdesign-Schinck/carpark24
- Planung: `planung/BAUPLAN.md` (was gebaut wird, Status), `planung/ARCHITEKTUR.md` (Zielsystem, Datenmodell, Recht, Risiken)

## Befehle

```bash
npm install
npm run dev        # lokale Entwicklung
npm run build      # Typprüfung + Build nach /docs (GitHub Pages liest main:/docs)
```

Veröffentlichen: `npm run build`, dann `docs/` mitcommitten und `main` pushen. Pages ist auf "Deploy from a branch: main /docs" gestellt.

## Harte Regeln

1. **Sprache Deutsch**, Endkunden werden geduzt, Händler im Portal ebenfalls.
2. **Niemals Gedankenstriche** (– oder —) in UI-Texten, Kommentaren oder Doku. Stattdessen Doppelpunkt, Komma, Punkt oder "bis" (z. B. "12.000 bis 18.000 €").
3. **Keine erfundenen Echtdaten**: alle Firmen, Personen, Bewertungen sind Demo-Daten aus `src/data/seed.ts`. Keine echten Firmennamen als Händler. Echte Logos nur als Markenbuttons (WhatsApp, Google) und als **Fahrzeugmarken-Logos** in Originalfarben (`public/img/marken`, Komponenten `MarkenLogo`, `MarkenKacheln`, `MarkenWahl` aus `src/components/fahrzeug/Marken.tsx`), nur zur Kennzeichnung der Marke.
4. **Nichts von Wiveda kopieren** (Texte, Bilder, Code). Wiveda ist Vorbild für Aufbau und Bedienung: kleine Headline, Konfigurator direkt im Hero, Logo-Kacheln für Marken, kurzer Funnel, mobile Sidebar mit Icons.
5. Jede Seite muss **ohne Konsolenfehler** laufen, mobil und Desktop. `npm run build` muss fehlerfrei sein.

## Design-System

- Zwei Welten: **dunkel** (Website, Ankauf: `SiteLayout`) und **hell** (Börse: `SiteLayout hell`, Portale: `PortalLayout`).
- Farben und Schriften nur über Tokens in `src/styles/index.css` (`ink-*`, `brand-*`, `signal-*`, `success-*`, `danger-*`, `info-*`). Keine freien Hexwerte, Ausnahme Händler-Badgefarben aus den Daten.
- Typografie: `.h-display` (Hero), `.h-section` (Abschnitte), `.h-card` (Karten), `.price` (Preise, immer groß und fett), `.eyebrow`.
- UI-Bausteine aus `src/components/ui`: `Button` (immer Pille, `magnetisch` für Haupt-CTAs), `Badge`, `Feld`, `Auswahl`, `Textfeld`, `Checkbox`, `Kachelwahl`, `Karte`, `Kennzahl`, `Tabs`, `Modal`, `Lightbox`, `Leer`, `Abschnitt`, `FahrzeugBild` (mit Ersatzdarstellung), `HaendlerBadge`, `Avatar`, `PfeilLink`.
- Fahrzeuge immer mit `FahrzeugKarte` aus `src/components/fahrzeug/FahrzeugKarte.tsx` zeigen.

### Motion-Standard (Pflicht auf allen Website- und Börsenseiten)

Bausteine in `src/components/motion`: `WordReveal` (Headlines Wort für Wort), `Reveal` (Scroll-Reveal mit Unschärfe), `CurtainImage` (Bild per Vorhang mit Parallax), `Marquee` (Laufband), `ScrollText` (große Schrift gegenläufig), `CountUp` (hochzählende Zahlen und Preise), `TiltCard` (3D-Kippkarte), `Magnetic`/`Button magnetisch` (magnetisch mit Glanz).
Global und automatisch: eigener Cursor, Scroll-Fortschrittsbalken, Header versteckt sich beim Scrollen, Seitenwechsel mit Vorhang, weiches Scrollen (Lenis), WhatsApp-Button und Kontaktformular am Seitenende (beides im `SiteLayout`).
Portale sind App-Bereiche: dort nur dezente Übergänge, kein eigener Cursor, kein Lenis.

**Referenzen zum Abschauen:** `src/pages/public/Startseite.tsx` (Website), `src/pages/haendler/Dashboard.tsx` (Portal).

### Conversion-Regeln (Ankauf)

- Der Konfigurator (`src/components/fahrzeug/Konfigurator.tsx`) ist das Hauptargument: startet vorbelegt, zeigt sofort einen Live-Preis.
- Funnel `Verkaufen.tsx` hat 4 Schritte: Marke und Modell (Logo-Kacheln, Modell tippen springt weiter), Alter und Kilometer (Chips, Regler), Zustand und Wunsch (optionale Details eingeklappt), Kontakt. Kommt der Nutzer mit Marke und Modell aus dem Konfigurator, startet er bei Schritt 2.
- Headlines auf Einstiegsseiten bleiben klein (etwa 2 bis 2,5 rem), die Interaktion steht im Vordergrund.

## Daten und Logik

- Typen = späteres Datenbankschema: `src/data/types.ts`. Demo-Daten: `src/data/seed.ts` (bei Schemaänderung `DB_VERSION` erhöhen).
- Lesen: `useDb(db => ...)` aus `src/api/db.ts`, Helfer in `src/api/selectors.ts`.
- Schreiben: **nur** über Funktionen in `src/api/index.ts` (jede entspricht einem späteren REST-Endpunkt). Fehlt eine, dort ergänzen.
- Lead-Verteilung: `src/api/verteilung.ts`. Preisschätzung: `src/lib/bewertung.ts`. Formatierung: `src/lib/format.ts` (euro, km, ez, datum, relativ ...).
- Sitzung/Rolle: `useSession()` aus `src/store/session.tsx`. Hinweise: `useToast()`.

## Neue Seite bauen

Alle Routen existieren schon (`src/App.tsx`). Jede offene Seite ist eine Platzhalterdatei mit Bauplan-ID im Kommentar.
1. Abschnitt in `planung/BAUPLAN.md` lesen.
2. Platzhalterdatei komplett ersetzen (Default-Export behalten).
3. Portalseiten in `<PortalSeite titel=... aktionen=...>` packen, Websiteseiten mit `Seitenkopf` oder eigenem Hero starten.
4. `npm run build`, Seite prüfen (Desktop 1440 px und Mobil 390 px), Status im Bauplan auf ✅ setzen, committen.

## Bilder

Demo-Fotos liegen in `public/img/fahrzeuge/cp24-*.jpg` und `public/img/szenen/cp24-*.jpg`. Sie werden lokal auf Maxis PC mit ComfyUI erzeugt
(Bildbrücke `C:\Users\Maxi\Documents\KI-Bilder`, Aufträge `cp24-*`). Fehlt ein Bild, zeigt `FahrzeugBild` automatisch einen gestalteten Ersatz.
