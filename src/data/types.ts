/* =========================================================
   CarPark24 Datenmodell
   Diese Typen entsprechen den späteren Datenbanktabellen.
   Die Vorschau speichert alles im Browser (localStorage) über src/api.
   Änderungen hier immer auch in planung/ARCHITEKTUR.md nachziehen.
   ========================================================= */

export type Id = string
export type IsoDate = string // z. B. 2026-12-15T10:30:00.000Z

/* ---------- Rollen und Nutzer ---------- */
export type Rolle = 'besucher' | 'privat' | 'haendler' | 'admin'

export interface Nutzer {
  id: Id
  rolle: Exclude<Rolle, 'besucher'>
  vorname: string
  nachname: string
  email: string
  telefon: string
  plz: string
  ort: string
  haendlerId?: Id // nur Rolle "haendler"
  avatarFarbe: string
  erstelltAm: IsoDate
  letzterLogin: IsoDate
  status: 'aktiv' | 'gesperrt' | 'unbestaetigt'
}

/* ---------- Händler ---------- */
export type HaendlerStatus = 'aktiv' | 'pruefung' | 'pausiert' | 'gesperrt'

export interface Haendler {
  id: Id
  slug: string
  firma: string
  kuerzel: string // 2 bis 3 Buchstaben für das Logo-Badge
  farbe: string // Badge-Farbe
  inhaber: string
  strasse: string
  plz: string
  ort: string
  lat: number
  lng: number
  telefon: string
  email: string
  website?: string
  beschreibung: string
  oeffnungszeiten: string
  bewertung: number // 1 bis 5
  anzahlBewertungen: number
  verifiziert: boolean
  eigenbetrieb: boolean // true = eigener Ankauf von CarPark24 (Freund)
  status: HaendlerStatus
  paketId: Id
  einzugsgebietKm: number
  schwerpunkte: string[] // Marken oder Segmente
  leadsProMonatMax: number
  seit: IsoDate
}

/* ---------- Fahrzeuge und Inserate ---------- */
export type Kategorie = 'pkw' | 'transporter' | 'wohnmobil' | 'motorrad'
export type Kraftstoff = 'Benzin' | 'Diesel' | 'Elektro' | 'Hybrid (Benzin)' | 'Plug-in-Hybrid' | 'Autogas'
export type Getriebe = 'Automatik' | 'Schaltgetriebe'
export type Karosserie = 'Limousine' | 'Kombi' | 'Kleinwagen' | 'SUV' | 'Coupé' | 'Cabrio' | 'Van' | 'Transporter' | 'Wohnmobil' | 'Motorrad'
export type InseratStatus = 'aktiv' | 'entwurf' | 'pruefung' | 'reserviert' | 'verkauft' | 'abgelaufen' | 'abgelehnt'
export type Promotion = 'top' | 'highlight' | 'hochschieben'

export interface Fahrzeug {
  id: Id
  titel: string
  marke: string
  modell: string
  variante: string
  kategorie: Kategorie
  karosserie: Karosserie
  erstzulassung: string // YYYY-MM
  kilometer: number
  kraftstoff: Kraftstoff
  getriebe: Getriebe
  leistungKw: number
  farbe: string
  tueren?: number
  sitze?: number
  vorbesitzer: number
  hu: string // YYYY-MM
  unfallfrei: boolean
  scheckheft: boolean
  garantieMonate?: number
  verbrauch?: string
  co2?: string
  preis: number
  preisTyp: 'festpreis' | 'vb'
  mwstAusweisbar: boolean
  bilder: string[] // Pfade relativ zu public/, z. B. img/fahrzeuge/cp24-911.jpg
  ausstattung: string[]
  beschreibung: string
  anbieterTyp: 'haendler' | 'privat'
  anbieterId: Id // Haendler.id oder Nutzer.id
  plz: string
  ort: string
  status: InseratStatus
  promotion?: Promotion
  promotionBis?: IsoDate
  erstelltAm: IsoDate
  aufrufe: number
  merkungen: number
  anfragen: number
  quelle: 'manuell' | 'ankauf' | 'import' | 'ki-assistent'
}

/* ---------- Ankauf und Vermittlung (Leads) ---------- */
export type VerkaufsWunsch = 'sofortverkauf' | 'vermittlung' | 'inserat'
export type LeadStatus =
  | 'neu' // eingegangen, noch keinem Händler zugewiesen
  | 'zugewiesen' // an Händler verteilt, wartet auf Annahme
  | 'kontaktiert'
  | 'besichtigung'
  | 'angebot'
  | 'angekauft'
  | 'vermittelt'
  | 'verloren'
export type LeadQuelle = 'website' | 'google-ads' | 'meta' | 'seo' | 'empfehlung' | 'whatsapp'

export interface LeadFahrzeug {
  marke: string
  modell: string
  variante?: string
  erstzulassung: string
  kilometer: number
  kraftstoff: Kraftstoff
  getriebe: Getriebe
  leistungKw?: number
  farbe?: string
  vorbesitzer: number
  unfallfrei: boolean
  scheckheft: boolean
  hu: string
  zustand: 'sehr gut' | 'gut' | 'gebraucht' | 'reparaturbedürftig'
  maengel?: string
  ausstattung: string[]
  bilder: string[]
}

export interface Angebot {
  id: Id
  haendlerId: Id
  betrag: number
  gueltigBis: IsoDate
  status: 'offen' | 'angenommen' | 'abgelehnt' | 'abgelaufen'
  nachricht?: string
  erstelltAm: IsoDate
}

export interface Notiz {
  id: Id
  autorId: Id
  text: string
  erstelltAm: IsoDate
}

export interface Ereignis {
  id: Id
  zeit: IsoDate
  typ: 'eingang' | 'zuweisung' | 'status' | 'angebot' | 'termin' | 'notiz' | 'nachricht' | 'system'
  text: string
  autorId?: Id
}

export interface Lead {
  id: Id // z. B. CP-24-1042
  erstelltAm: IsoDate
  quelle: LeadQuelle
  verkaeufer: { nutzerId?: Id; name: string; email: string; telefon: string; plz: string; ort: string }
  fahrzeug: LeadFahrzeug
  wunsch: VerkaufsWunsch
  preisvorstellung?: number
  schaetzung: { min: number; max: number } // automatische Preisspanne
  status: LeadStatus
  haendlerId?: Id
  zugewiesenAm?: IsoDate
  angebote: Angebot[]
  terminId?: Id
  notizen: Notiz[]
  verlauf: Ereignis[]
  verlustGrund?: string
  ankaufpreis?: number
}

/* ---------- Termine ---------- */
export interface Termin {
  id: Id
  haendlerId: Id
  leadId?: Id
  titel: string
  typ: 'besichtigung' | 'abholung' | 'telefonat' | 'probefahrt'
  start: IsoDate
  dauerMin: number
  ort: string
  status: 'geplant' | 'bestaetigt' | 'erledigt' | 'abgesagt'
}

/* ---------- Abrechnung ---------- */
export interface Provision {
  id: Id
  haendlerId: Id
  leadId?: Id
  art: 'erfolgsprovision' | 'lead-gebuehr' | 'abo' | 'promotion'
  beschreibung: string
  betrag: number // netto in Euro
  datum: IsoDate
  status: 'offen' | 'abgerechnet' | 'bezahlt' | 'storniert'
  rechnungsNr?: string
}

export interface Paket {
  id: Id
  name: string
  zielgruppe: 'privat' | 'haendler'
  preis: number // Euro netto, bei Händler pro Monat, bei Privat einmalig
  intervall: 'einmalig' | 'monatlich'
  laufzeitTage?: number
  inserateLimit: number | null // null = unbegrenzt
  leadsInklusive: number
  erfolgsprovision: number // Euro je angekauftem Lead
  features: string[]
  hervorgehoben?: boolean
  aktiv: boolean
}

/* ---------- Lead-Verteilung ---------- */
export interface Verteilregel {
  id: Id
  name: string
  aktiv: boolean
  prioritaet: number // kleiner = zuerst
  modus: 'eigenankauf-zuerst' | 'rundlauf' | 'naechster-haendler' | 'exklusiv'
  kriterien: {
    radiusKm?: number
    marken?: string[]
    maxAlterJahre?: number
    minWert?: number
    maxWert?: number
    wunsch?: VerkaufsWunsch[]
    kraftstoffe?: Kraftstoff[]
  }
  haendlerIds: Id[]
  annahmeFristStunden: number // danach geht der Lead an den nächsten Händler
}

/* ---------- Kommunikation ---------- */
export interface Konversation {
  id: Id
  betreff: string
  fahrzeugId?: Id
  leadId?: Id
  teilnehmer: Id[] // Nutzer.id
  nachrichten: { id: Id; vonId: Id; text: string; zeit: IsoDate; gelesen: boolean }[]
}

/* ---------- System ---------- */
export interface ProtokollEintrag {
  id: Id
  zeit: IsoDate
  nutzerId: Id
  aktion: string
  objekt: string
}

export interface Einstellungen {
  plattformName: string
  standardRadiusKm: number
  annahmeFristStunden: number
  autoFreigabeInserate: boolean
  privatInserateKostenlos: boolean
  waehrung: 'EUR'
}

export interface Datenbank {
  version: number
  nutzer: Nutzer[]
  haendler: Haendler[]
  fahrzeuge: Fahrzeug[]
  leads: Lead[]
  termine: Termin[]
  provisionen: Provision[]
  pakete: Paket[]
  verteilregeln: Verteilregel[]
  konversationen: Konversation[]
  protokoll: ProtokollEintrag[]
  merkliste: Record<Id, Id[]> // nutzerId oder "gast" -> Fahrzeug-IDs
  einstellungen: Einstellungen
}
