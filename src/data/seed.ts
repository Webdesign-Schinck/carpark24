/* =========================================================
   Demo-Daten für die Vorschau. Alle Firmen, Personen und Zahlen sind erfunden.
   Datumswerte werden relativ zu "jetzt" erzeugt, damit die Demo immer frisch wirkt.
   Zufall ist deterministisch (fester Seed), damit alle dieselben Daten sehen.
   ========================================================= */
import type {
  Datenbank, Fahrzeug, Haendler, Lead, LeadStatus, LeadQuelle, Nutzer, Paket, Provision, Termin, Verteilregel,
  Konversation, Kraftstoff, Getriebe, VerkaufsWunsch, LeadFahrzeug, Ereignis,
} from './types'
import { schaetzePreis } from '@/lib/bewertung'

export const DB_VERSION = 3

/* ---------- Hilfsfunktionen ---------- */
function prng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const now = () => Date.now()
const vor = (tage: number, stunden = 0) => new Date(now() - tage * 86400000 - stunden * 3600000).toISOString()
const inTagen = (tage: number, stunde = 10, minute = 0) => {
  const d = new Date(now() + tage * 86400000)
  d.setHours(stunde, minute, 0, 0)
  return d.toISOString()
}
const img = (n: string) => `img/fahrzeuge/${n}.jpg`

/* ---------- Pakete ---------- */
export const pakete: Paket[] = [
  { id: 'p-basis', name: 'Basis', zielgruppe: 'privat', preis: 0, intervall: 'einmalig', laufzeitTage: 30, inserateLimit: 1, leadsInklusive: 0, erfolgsprovision: 0, aktiv: true,
    features: ['Inserat 30 Tage online', 'Bis zu 15 Fotos', 'Anfragen per Chat und E-Mail', 'Kostenloses Ankaufangebot'] },
  { id: 'p-highlight', name: 'Highlight', zielgruppe: 'privat', preis: 4.9, intervall: 'einmalig', laufzeitTage: 14, inserateLimit: 1, leadsInklusive: 0, erfolgsprovision: 0, aktiv: true,
    features: ['Farbig hervorgehoben in der Trefferliste', '14 Tage Laufzeit', 'Bis zu 30 Fotos'] },
  { id: 'p-top', name: 'Top-Inserat', zielgruppe: 'privat', preis: 9.9, intervall: 'einmalig', laufzeitTage: 14, inserateLimit: 1, leadsInklusive: 0, erfolgsprovision: 0, aktiv: true, hervorgehoben: true,
    features: ['Ganz oben in den Suchergebnissen', 'Highlight inklusive', 'Auf der Startseite in "Neu im Park"', 'Statistik zu Aufrufen'] },
  { id: 'p-start', name: 'Start', zielgruppe: 'haendler', preis: 49, intervall: 'monatlich', inserateLimit: 25, leadsInklusive: 5, erfolgsprovision: 149, aktiv: true,
    features: ['25 aktive Inserate', '5 Ankauf-Leads pro Monat inklusive', 'Händlerprofil mit Bewertungen', 'Lead-Postfach und Termine'] },
  { id: 'p-pro', name: 'Pro', zielgruppe: 'haendler', preis: 149, intervall: 'monatlich', inserateLimit: 100, leadsInklusive: 20, erfolgsprovision: 99, aktiv: true, hervorgehoben: true,
    features: ['100 aktive Inserate', '20 Ankauf-Leads pro Monat inklusive', '3 Top-Platzierungen pro Monat', 'Pipeline, Team-Zugänge, Statistiken'] },
  { id: 'p-premium', name: 'Premium', zielgruppe: 'haendler', preis: 349, intervall: 'monatlich', inserateLimit: null, leadsInklusive: 60, erfolgsprovision: 69, aktiv: true,
    features: ['Unbegrenzte Inserate', '60 Ankauf-Leads pro Monat inklusive', 'Exklusives Einzugsgebiet möglich', 'Bestands-Import per Schnittstelle'] },
]

/* ---------- Händler ---------- */
export const haendler: Haendler[] = [
  { id: 'h-cp24', slug: 'carpark24-ankaufzentrum', firma: 'CarPark24 Ankaufzentrum', kuerzel: 'P24', farbe: '#2F6BFF', inhaber: 'CarPark24 GmbH (Demo)',
    strasse: 'Am Parkhaus 24', plz: '80939', ort: 'München', lat: 48.205, lng: 11.585, telefon: '089 2424 2424', email: 'ankauf@carpark24.demo', website: 'carpark24.demo',
    beschreibung: 'Unser eigener Ankauf. Wir kaufen dein Auto direkt, zahlen sofort und kümmern uns um Abmeldung und Abholung.',
    oeffnungszeiten: 'Mo bis Fr 9 bis 19 Uhr, Sa 10 bis 15 Uhr', bewertung: 4.9, anzahlBewertungen: 412, verifiziert: true, eigenbetrieb: true, status: 'aktiv',
    paketId: 'p-premium', einzugsgebietKm: 80, schwerpunkte: ['Alle Marken', 'Sofortankauf', 'Abholung'], leadsProMonatMax: 999, seit: vor(700) },
  { id: 'h-isartal', slug: 'autohaus-isartal', firma: 'Autohaus Isartal', kuerzel: 'AI', farbe: '#0EA5A4', inhaber: 'Stefan Huber (Demo)',
    strasse: 'Sauerlacher Straße 12', plz: '82515', ort: 'Wolfratshausen', lat: 47.913, lng: 11.425, telefon: '08171 555 120', email: 'verkauf@isartal.demo',
    beschreibung: 'Familiengeführtes Autohaus mit Schwerpunkt auf jungen Gebrauchten aus dem VW-Konzern.',
    oeffnungszeiten: 'Mo bis Fr 8 bis 18 Uhr, Sa 9 bis 13 Uhr', bewertung: 4.7, anzahlBewertungen: 238, verifiziert: true, eigenbetrieb: false, status: 'aktiv',
    paketId: 'p-pro', einzugsgebietKm: 50, schwerpunkte: ['Volkswagen', 'Audi', 'Skoda'], leadsProMonatMax: 25, seit: vor(420) },
  { id: 'h-brunner', slug: 'fahrzeughandel-brunner', firma: 'Fahrzeughandel Brunner', kuerzel: 'FB', farbe: '#E4572E', inhaber: 'Andrea Brunner (Demo)',
    strasse: 'Schleißheimer Straße 88', plz: '85221', ort: 'Dachau', lat: 48.26, lng: 11.434, telefon: '08131 777 30', email: 'info@brunner.demo',
    beschreibung: 'Ankauf und Verkauf aller Marken, auch mit Mängeln. Schnelle Abwicklung, faire Preise.',
    oeffnungszeiten: 'Mo bis Sa 9 bis 18 Uhr', bewertung: 4.5, anzahlBewertungen: 156, verifiziert: true, eigenbetrieb: false, status: 'aktiv',
    paketId: 'p-start', einzugsgebietKm: 40, schwerpunkte: ['Alle Marken', 'Export', 'Mängelfahrzeuge'], leadsProMonatMax: 10, seit: vor(300) },
  { id: 'h-amper', slug: 'ampergarage-automobile', firma: 'Ampergarage Automobile', kuerzel: 'AG', farbe: '#7B61FF', inhaber: 'Jonas Leitner (Demo)',
    strasse: 'Augsburger Straße 41', plz: '82256', ort: 'Fürstenfeldbruck', lat: 48.178, lng: 11.255, telefon: '08141 400 77', email: 'hallo@ampergarage.demo',
    beschreibung: 'BMW und MINI Spezialist mit eigener Werkstatt. Jedes Fahrzeug mit 12 Monaten Garantie.',
    oeffnungszeiten: 'Mo bis Fr 9 bis 18 Uhr', bewertung: 4.8, anzahlBewertungen: 97, verifiziert: true, eigenbetrieb: false, status: 'aktiv',
    paketId: 'p-pro', einzugsgebietKm: 45, schwerpunkte: ['BMW', 'MINI'], leadsProMonatMax: 20, seit: vor(210) },
  { id: 'h-emobil', slug: 'e-mobil-sued', firma: 'E-Mobil Süd', kuerzel: 'EM', farbe: '#16B878', inhaber: 'Lea Wagner (Demo)',
    strasse: 'Schleißheimer Straße 5', plz: '85748', ort: 'Garching', lat: 48.249, lng: 11.651, telefon: '089 3200 450', email: 'team@emobil-sued.demo',
    beschreibung: 'Gebrauchte Elektroautos mit Batteriezertifikat. Beratung zu Laden und Förderung.',
    oeffnungszeiten: 'Di bis Sa 10 bis 18 Uhr', bewertung: 4.6, anzahlBewertungen: 64, verifiziert: true, eigenbetrieb: false, status: 'aktiv',
    paketId: 'p-start', einzugsgebietKm: 60, schwerpunkte: ['Elektro', 'Plug-in-Hybrid', 'Tesla'], leadsProMonatMax: 10, seit: vor(150) },
  { id: 'h-ammersee', slug: 'van-camper-center-ammersee', firma: 'Van & Camper Center Ammersee', kuerzel: 'VC', farbe: '#F59E0B', inhaber: 'Michael Seitz (Demo)',
    strasse: 'Seestraße 3', plz: '82211', ort: 'Herrsching', lat: 48.0, lng: 11.175, telefon: '08152 990 10', email: 'service@vancenter.demo',
    beschreibung: 'Campingbusse, Vans und Transporter. Ausbau, Vermietung und Ankauf.',
    oeffnungszeiten: 'Mo bis Fr 9 bis 17 Uhr, Sa 10 bis 14 Uhr', bewertung: 4.7, anzahlBewertungen: 121, verifiziert: true, eigenbetrieb: false, status: 'aktiv',
    paketId: 'p-pro', einzugsgebietKm: 120, schwerpunkte: ['Wohnmobile', 'Vans', 'Transporter'], leadsProMonatMax: 15, seit: vor(260) },
  { id: 'h-kontor', slug: 'sportwagen-kontor', firma: 'Sportwagen Kontor', kuerzel: 'SK', farbe: '#111827', inhaber: 'Dr. Felix Brandt (Demo)',
    strasse: 'Südliche Münchner Straße 20', plz: '82031', ort: 'Grünwald', lat: 48.04, lng: 11.53, telefon: '089 6400 911', email: 'kontakt@sportwagen-kontor.demo',
    beschreibung: 'Sportwagen und Premiumfahrzeuge ab 60.000 €. Diskreter Ankauf, Finanzierung, Inzahlungnahme.',
    oeffnungszeiten: 'Mo bis Fr 10 bis 19 Uhr, Sa nach Vereinbarung', bewertung: 4.9, anzahlBewertungen: 58, verifiziert: true, eigenbetrieb: false, status: 'aktiv',
    paketId: 'p-premium', einzugsgebietKm: 150, schwerpunkte: ['Porsche', 'Audi RS', 'BMW M'], leadsProMonatMax: 30, seit: vor(180) },
  { id: 'h-erding', slug: 'autoparadies-erding', firma: 'Autoparadies Erding', kuerzel: 'AE', farbe: '#DB2777', inhaber: 'Kemal Yilmaz (Demo)',
    strasse: 'Landshuter Straße 70', plz: '85435', ort: 'Erding', lat: 48.31, lng: 11.906, telefon: '08122 470 80', email: 'info@autoparadies.demo',
    beschreibung: 'Neu registriert, Unterlagen in Prüfung.', oeffnungszeiten: 'Mo bis Sa 9 bis 19 Uhr', bewertung: 0, anzahlBewertungen: 0,
    verifiziert: false, eigenbetrieb: false, status: 'pruefung', paketId: 'p-start', einzugsgebietKm: 40, schwerpunkte: ['Alle Marken'], leadsProMonatMax: 10, seit: vor(2) },
]

/* ---------- Nutzer ---------- */
export const DEMO = {
  privat: 'u-thomas',
  haendler: 'u-daniel', // CarPark24 Ankaufzentrum (Eigenbetrieb)
  haendlerPartner: 'u-stefan', // Autohaus Isartal (Partner)
  admin: 'u-admin',
} as const

export const nutzer: Nutzer[] = [
  { id: 'u-thomas', rolle: 'privat', vorname: 'Thomas', nachname: 'Berger', email: 'thomas.berger@mail.demo', telefon: '0151 2345 6789', plz: '80796', ort: 'München',
    avatarFarbe: '#2F6BFF', erstelltAm: vor(40), letzterLogin: vor(0, 2), status: 'aktiv' },
  { id: 'u-laura', rolle: 'privat', vorname: 'Laura', nachname: 'Kessler', email: 'laura.k@mail.demo', telefon: '0160 9876 5432', plz: '85354', ort: 'Freising',
    avatarFarbe: '#DB2777', erstelltAm: vor(25), letzterLogin: vor(1), status: 'aktiv' },
  { id: 'u-mehmet', rolle: 'privat', vorname: 'Mehmet', nachname: 'Aydin', email: 'm.aydin@mail.demo', telefon: '0176 5544 3322', plz: '82110', ort: 'Germering',
    avatarFarbe: '#16B878', erstelltAm: vor(12), letzterLogin: vor(3), status: 'aktiv' },
  { id: 'u-sophie', rolle: 'privat', vorname: 'Sophie', nachname: 'Neumann', email: 'sophie.n@mail.demo', telefon: '0157 1122 3344', plz: '81737', ort: 'München',
    avatarFarbe: '#F59E0B', erstelltAm: vor(5), letzterLogin: vor(5), status: 'unbestaetigt' },
  { id: 'u-daniel', rolle: 'haendler', vorname: 'Daniel', nachname: 'Roth', email: 'daniel@carpark24.demo', telefon: '089 2424 2424', plz: '80939', ort: 'München',
    haendlerId: 'h-cp24', avatarFarbe: '#2F6BFF', erstelltAm: vor(700), letzterLogin: vor(0, 1), status: 'aktiv' },
  { id: 'u-stefan', rolle: 'haendler', vorname: 'Stefan', nachname: 'Huber', email: 'stefan@isartal.demo', telefon: '08171 555 120', plz: '82515', ort: 'Wolfratshausen',
    haendlerId: 'h-isartal', avatarFarbe: '#0EA5A4', erstelltAm: vor(420), letzterLogin: vor(0, 5), status: 'aktiv' },
  { id: 'u-andrea', rolle: 'haendler', vorname: 'Andrea', nachname: 'Brunner', email: 'andrea@brunner.demo', telefon: '08131 777 30', plz: '85221', ort: 'Dachau',
    haendlerId: 'h-brunner', avatarFarbe: '#E4572E', erstelltAm: vor(300), letzterLogin: vor(2), status: 'aktiv' },
  { id: 'u-jonas', rolle: 'haendler', vorname: 'Jonas', nachname: 'Leitner', email: 'jonas@ampergarage.demo', telefon: '08141 400 77', plz: '82256', ort: 'Fürstenfeldbruck',
    haendlerId: 'h-amper', avatarFarbe: '#7B61FF', erstelltAm: vor(210), letzterLogin: vor(1), status: 'aktiv' },
  { id: 'u-lea', rolle: 'haendler', vorname: 'Lea', nachname: 'Wagner', email: 'lea@emobil-sued.demo', telefon: '089 3200 450', plz: '85748', ort: 'Garching',
    haendlerId: 'h-emobil', avatarFarbe: '#16B878', erstelltAm: vor(150), letzterLogin: vor(4), status: 'aktiv' },
  { id: 'u-michael', rolle: 'haendler', vorname: 'Michael', nachname: 'Seitz', email: 'michael@vancenter.demo', telefon: '08152 990 10', plz: '82211', ort: 'Herrsching',
    haendlerId: 'h-ammersee', avatarFarbe: '#F59E0B', erstelltAm: vor(260), letzterLogin: vor(1), status: 'aktiv' },
  { id: 'u-felix', rolle: 'haendler', vorname: 'Felix', nachname: 'Brandt', email: 'felix@sportwagen-kontor.demo', telefon: '089 6400 911', plz: '82031', ort: 'Grünwald',
    haendlerId: 'h-kontor', avatarFarbe: '#111827', erstelltAm: vor(180), letzterLogin: vor(0, 8), status: 'aktiv' },
  { id: 'u-kemal', rolle: 'haendler', vorname: 'Kemal', nachname: 'Yilmaz', email: 'kemal@autoparadies.demo', telefon: '08122 470 80', plz: '85435', ort: 'Erding',
    haendlerId: 'h-erding', avatarFarbe: '#DB2777', erstelltAm: vor(2), letzterLogin: vor(2), status: 'unbestaetigt' },
  { id: 'u-admin', rolle: 'admin', vorname: 'Plattform', nachname: 'Admin', email: 'admin@carpark24.demo', telefon: '089 2424 0000', plz: '80939', ort: 'München',
    avatarFarbe: '#0C0E12', erstelltAm: vor(720), letzterLogin: vor(0, 0.5), status: 'aktiv' },
]

/* ---------- Fahrzeuge (Börse) ---------- */
type FzBasis = Omit<Fahrzeug, 'id' | 'titel' | 'erstelltAm' | 'aufrufe' | 'merkungen' | 'anfragen' | 'status' | 'quelle'> &
  Partial<Pick<Fahrzeug, 'status' | 'quelle'>> & { tage: number }

const fz = (id: string, d: FzBasis, r: () => number): Fahrzeug => {
  const { tage, ...rest } = d
  return {
    id,
    titel: `${d.marke} ${d.modell} ${d.variante}`.trim(),
    erstelltAm: vor(tage, Math.floor(r() * 20)),
    aufrufe: Math.floor(80 + r() * 1900),
    merkungen: Math.floor(r() * 60),
    anfragen: Math.floor(r() * 14),
    status: d.status ?? 'aktiv',
    quelle: d.quelle ?? 'manuell',
    ...rest,
  }
}

function erzeugeFahrzeuge(r: () => number): Fahrzeug[] {
  const AUSST_STANDARD = ['Klimaautomatik', 'Navigationssystem', 'Sitzheizung', 'Einparkhilfe hinten', 'LED-Scheinwerfer', 'Apple CarPlay', 'Tempomat']
  return [
    fz('fz-911', { marke: 'Porsche', modell: '911', variante: 'Carrera (992)', kategorie: 'pkw', karosserie: 'Coupé', erstzulassung: '2020-05', kilometer: 24300,
      kraftstoff: 'Benzin', getriebe: 'Automatik', leistungKw: 283, farbe: 'GT-Silbermetallic', tueren: 2, sitze: 4, vorbesitzer: 1, hu: '2027-05', unfallfrei: true, scheckheft: true,
      garantieMonate: 24, verbrauch: '10,1 l/100 km (komb.)', co2: '229 g/km', preis: 109900, preisTyp: 'festpreis', mwstAusweisbar: true,
      bilder: [img('cp24-911'), img('cp24-911-heck'), img('cp24-911-innen')],
      ausstattung: ['Sport Chrono Paket', 'Sportabgasanlage', 'BOSE Surround', 'Matrix LED', 'Lenkradheizung', 'Rückfahrkamera', 'Sitzbelüftung', 'Adaptive Sportsitze Plus'],
      beschreibung: 'Porsche Approved Garantie bis 05/2027. Scheckheft lückenlos im Porsche Zentrum, Nichtraucher, unfallfrei, Garagenfahrzeug. Sommer- und Winterräder auf Originalfelgen.',
      anbieterTyp: 'haendler', anbieterId: 'h-kontor', plz: '82031', ort: 'Grünwald', promotion: 'top', promotionBis: inTagen(9), tage: 3 }, r),
    fz('fz-rs6', { marke: 'Audi', modell: 'RS6', variante: 'Avant 4.0 TFSI quattro', kategorie: 'pkw', karosserie: 'Kombi', erstzulassung: '2021-03', kilometer: 41200,
      kraftstoff: 'Benzin', getriebe: 'Automatik', leistungKw: 441, farbe: 'Nardograu', tueren: 5, sitze: 5, vorbesitzer: 1, hu: '2027-03', unfallfrei: true, scheckheft: true,
      garantieMonate: 12, verbrauch: '12,7 l/100 km (komb.)', co2: '289 g/km', preis: 104900, preisTyp: 'vb', mwstAusweisbar: true,
      bilder: [img('cp24-rs6'), img('cp24-rs6-heck'), img('cp24-rs6-innen')],
      ausstattung: ['Dynamik Paket plus', 'Keramikbremse', 'B&O 3D Sound', 'Head-up-Display', 'Panoramadach', 'Allradlenkung', 'Massagesitze', 'Nachtsicht'],
      beschreibung: 'Vollausstattung, Vmax 305 km/h, Keramikbremse. Werksgarantie und Audi Anschlussgarantie. Zweiter Satz Räder vorhanden.',
      anbieterTyp: 'haendler', anbieterId: 'h-kontor', plz: '82031', ort: 'Grünwald', promotion: 'top', promotionBis: inTagen(5), tage: 6 }, r),
    fz('fz-320d', { marke: 'BMW', modell: '3er', variante: '320d Touring M Sport', kategorie: 'pkw', karosserie: 'Kombi', erstzulassung: '2020-09', kilometer: 89400,
      kraftstoff: 'Diesel', getriebe: 'Automatik', leistungKw: 140, farbe: 'Mineralgrau metallic', tueren: 5, sitze: 5, vorbesitzer: 1, hu: '2026-09', unfallfrei: true, scheckheft: true,
      garantieMonate: 12, verbrauch: '5,0 l/100 km (komb.)', co2: '131 g/km', preis: 27900, preisTyp: 'festpreis', mwstAusweisbar: false,
      bilder: [img('cp24-bmw-320d'), img('cp24-bmw-320d-heck'), img('cp24-bmw-320d-innen')],
      ausstattung: ['M Sportpaket', 'Live Cockpit Professional', 'Anhängerkupplung', 'Sportsitze', 'Rückfahrkamera', ...AUSST_STANDARD],
      beschreibung: 'Gepflegter Touring aus erster Hand, BMW Service lückenlos, neue Bremsen vorne. HU wird vor Übergabe neu gemacht.',
      anbieterTyp: 'haendler', anbieterId: 'h-amper', plz: '82256', ort: 'Fürstenfeldbruck', promotion: 'highlight', tage: 1 }, r),
    fz('fz-gti', { marke: 'Volkswagen', modell: 'Golf', variante: 'GTI 2.0 TSI DSG', kategorie: 'pkw', karosserie: 'Kleinwagen', erstzulassung: '2021-06', kilometer: 42100,
      kraftstoff: 'Benzin', getriebe: 'Automatik', leistungKw: 180, farbe: 'Reinweiß', tueren: 5, sitze: 5, vorbesitzer: 1, hu: '2027-06', unfallfrei: true, scheckheft: true,
      garantieMonate: 12, verbrauch: '7,0 l/100 km (komb.)', co2: '159 g/km', preis: 31490, preisTyp: 'festpreis', mwstAusweisbar: true,
      bilder: [img('cp24-golf-gti')], ausstattung: ['IQ.LIGHT LED Matrix', 'Harman Kardon', 'DCC Fahrwerk', 'Head-up-Display', ...AUSST_STANDARD],
      beschreibung: 'GTI in Reinweiß mit DCC und Harman Kardon. Volkswagen Garantie, frischer Service.',
      anbieterTyp: 'haendler', anbieterId: 'h-isartal', plz: '82515', ort: 'Wolfratshausen', tage: 2 }, r),
    fz('fz-c220', { marke: 'Mercedes-Benz', modell: 'C-Klasse', variante: 'C 220 d T-Modell AMG Line', kategorie: 'pkw', karosserie: 'Kombi', erstzulassung: '2022-02', kilometer: 38500,
      kraftstoff: 'Diesel', getriebe: 'Automatik', leistungKw: 147, farbe: 'Obsidianschwarz metallic', tueren: 5, sitze: 5, vorbesitzer: 1, hu: '2027-02', unfallfrei: true, scheckheft: true,
      garantieMonate: 24, preis: 41900, preisTyp: 'festpreis', mwstAusweisbar: true, bilder: [img('cp24-c220d')],
      ausstattung: ['AMG Line', 'Digital Light', 'MBUX Augmented Reality', 'Burmester Sound', 'Memory-Sitze', ...AUSST_STANDARD],
      beschreibung: 'Junger Stern mit 24 Monaten Garantie. Leasingrückläufer, top gepflegt.',
      anbieterTyp: 'haendler', anbieterId: 'h-cp24', plz: '80939', ort: 'München', promotion: 'highlight', quelle: 'ankauf', tage: 4 }, r),
    fz('fz-a4', { marke: 'Audi', modell: 'A4', variante: 'Avant 40 TDI quattro S tronic', kategorie: 'pkw', karosserie: 'Kombi', erstzulassung: '2019-11', kilometer: 112300,
      kraftstoff: 'Diesel', getriebe: 'Automatik', leistungKw: 140, farbe: 'Navarrablau metallic', tueren: 5, sitze: 5, vorbesitzer: 2, hu: '2027-11', unfallfrei: true, scheckheft: true,
      preis: 24750, preisTyp: 'vb', mwstAusweisbar: false, bilder: [img('cp24-a4-avant')], ausstattung: ['Virtual Cockpit', 'Matrix LED', 'Anhängerkupplung', ...AUSST_STANDARD],
      beschreibung: 'Verkaufe meinen A4 Avant, da Firmenwagen kommt. Viel Langstrecke, Zahnriemen nicht nötig (Kette). Probefahrt nach Absprache in Freising.',
      anbieterTyp: 'privat', anbieterId: 'u-laura', plz: '85354', ort: 'Freising', tage: 5 }, r),
    fz('fz-model3', { marke: 'Tesla', modell: 'Model 3', variante: 'Long Range AWD', kategorie: 'pkw', karosserie: 'Limousine', erstzulassung: '2021-04', kilometer: 61200,
      kraftstoff: 'Elektro', getriebe: 'Automatik', leistungKw: 366, farbe: 'Perlmuttweiß', tueren: 4, sitze: 5, vorbesitzer: 1, hu: '2027-04', unfallfrei: true, scheckheft: true,
      verbrauch: '14,9 kWh/100 km', co2: '0 g/km', preis: 28900, preisTyp: 'festpreis', mwstAusweisbar: true, bilder: [img('cp24-model3')],
      ausstattung: ['Autopilot', 'Panoramadach', 'Wärmepumpe', 'Premium Audio', 'Batteriezertifikat 93 %'],
      beschreibung: 'Batterie-SoH 93 % laut Zertifikat. Wärmepumpe, Autopilot, Winterräder inklusive.',
      anbieterTyp: 'haendler', anbieterId: 'h-emobil', plz: '85748', ort: 'Garching', tage: 7 }, r),
    fz('fz-octavia', { marke: 'Skoda', modell: 'Octavia', variante: 'Combi 2.0 TDI Style', kategorie: 'pkw', karosserie: 'Kombi', erstzulassung: '2020-08', kilometer: 134800,
      kraftstoff: 'Diesel', getriebe: 'Schaltgetriebe', leistungKw: 110, farbe: 'Stahlgrau', tueren: 5, sitze: 5, vorbesitzer: 1, hu: '2026-08', unfallfrei: true, scheckheft: true,
      preis: 16990, preisTyp: 'vb', mwstAusweisbar: false, bilder: [img('cp24-octavia')], ausstattung: ['Virtual Cockpit', 'Anhängerkupplung', 'Canton Sound', ...AUSST_STANDARD],
      beschreibung: 'Ehrliches Familienauto, Scheckheft bei Skoda. Kleine Gebrauchsspuren, siehe Fotos.',
      anbieterTyp: 'privat', anbieterId: 'u-thomas', plz: '80796', ort: 'München', tage: 9 }, r),
    fz('fz-corsa', { marke: 'Opel', modell: 'Corsa', variante: '1.2 Edition', kategorie: 'pkw', karosserie: 'Kleinwagen', erstzulassung: '2021-03', kilometer: 29400,
      kraftstoff: 'Benzin', getriebe: 'Schaltgetriebe', leistungKw: 55, farbe: 'Rot', tueren: 5, sitze: 5, vorbesitzer: 1, hu: '2027-03', unfallfrei: true, scheckheft: true,
      preis: 13490, preisTyp: 'festpreis', mwstAusweisbar: false, bilder: [img('cp24-corsa')], ausstattung: ['Klimaanlage', 'Spurhalteassistent', 'Apple CarPlay', 'Allwetterreifen'],
      beschreibung: 'Ideales Erstauto, sparsam und wendig. Aus Ankauf, technisch geprüft.',
      anbieterTyp: 'haendler', anbieterId: 'h-cp24', plz: '80939', ort: 'München', quelle: 'ankauf', tage: 3 }, r),
    fz('fz-transit', { marke: 'Ford', modell: 'Transit Custom', variante: 'Kastenwagen 280 L1', kategorie: 'transporter', karosserie: 'Transporter', erstzulassung: '2019-07', kilometer: 148200,
      kraftstoff: 'Diesel', getriebe: 'Schaltgetriebe', leistungKw: 96, farbe: 'Frozen White', tueren: 4, sitze: 3, vorbesitzer: 1, hu: '2027-07', unfallfrei: true, scheckheft: true,
      preis: 19900, preisTyp: 'festpreis', mwstAusweisbar: true, bilder: [img('cp24-transit')], ausstattung: ['Trennwand', 'Holzboden', 'Anhängerkupplung', 'Klimaanlage', 'Tempomat'],
      beschreibung: 'Handwerkerfahrzeug, gepflegt, Laderaum mit Holzboden. MwSt. ausweisbar.',
      anbieterTyp: 'haendler', anbieterId: 'h-brunner', plz: '85221', ort: 'Dachau', tage: 11 }, r),
    fz('fz-california', { marke: 'Volkswagen', modell: 'T6.1 California', variante: 'Ocean 2.0 TDI DSG', kategorie: 'wohnmobil', karosserie: 'Wohnmobil', erstzulassung: '2021-05', kilometer: 55100,
      kraftstoff: 'Diesel', getriebe: 'Automatik', leistungKw: 150, farbe: 'Candyweiß / Ravennablau', tueren: 4, sitze: 4, vorbesitzer: 1, hu: '2027-05', unfallfrei: true, scheckheft: true,
      preis: 62900, preisTyp: 'vb', mwstAusweisbar: true, bilder: [img('cp24-california')], ausstattung: ['Aufstelldach elektrisch', 'Standheizung', 'Küchenzeile', 'Markise', 'Solarpanel', 'Fahrradträger'],
      beschreibung: 'Ocean mit Standheizung und Solar. Nichtraucher, keine Tiere, immer gepflegt.',
      anbieterTyp: 'haendler', anbieterId: 'h-ammersee', plz: '82211', ort: 'Herrsching', promotion: 'top', promotionBis: inTagen(12), tage: 2 }, r),
    fz('fz-mini', { marke: 'MINI', modell: 'Cooper', variante: 'S 3-Türer', kategorie: 'pkw', karosserie: 'Kleinwagen', erstzulassung: '2018-04', kilometer: 71300,
      kraftstoff: 'Benzin', getriebe: 'Schaltgetriebe', leistungKw: 141, farbe: 'British Racing Green', tueren: 3, sitze: 4, vorbesitzer: 2, hu: '2026-04', unfallfrei: true, scheckheft: true,
      preis: 15900, preisTyp: 'vb', mwstAusweisbar: false, bilder: [img('cp24-mini')], ausstattung: ['Harman Kardon', 'Sportsitze', 'Panoramadach', 'Sitzheizung'],
      beschreibung: 'Spaßauto in Racing Green mit weißem Dach. Zweite Hand, alle Rechnungen vorhanden.',
      anbieterTyp: 'privat', anbieterId: 'u-mehmet', plz: '82110', ort: 'Germering', tage: 6 }, r),
    fz('fz-x5', { marke: 'BMW', modell: 'X5', variante: 'xDrive45e M Sport', kategorie: 'pkw', karosserie: 'SUV', erstzulassung: '2020-10', kilometer: 79200,
      kraftstoff: 'Plug-in-Hybrid', getriebe: 'Automatik', leistungKw: 290, farbe: 'Carbonschwarz metallic', tueren: 5, sitze: 5, vorbesitzer: 1, hu: '2026-10', unfallfrei: true, scheckheft: true,
      garantieMonate: 12, preis: 46900, preisTyp: 'festpreis', mwstAusweisbar: true, bilder: [img('cp24-x5')],
      ausstattung: ['Luftfederung', 'Panoramadach Sky Lounge', 'Harman Kardon', 'Head-up-Display', 'Driving Assistant Professional', 'Anhängerkupplung'],
      beschreibung: 'Plug-in-Hybrid mit Luftfederung und Sky Lounge. BMW Premium Selection Garantie möglich.',
      anbieterTyp: 'haendler', anbieterId: 'h-amper', plz: '82256', ort: 'Fürstenfeldbruck', tage: 8 }, r),
    fz('fz-ioniq5', { marke: 'Hyundai', modell: 'Ioniq 5', variante: '77 kWh Uniq', kategorie: 'pkw', karosserie: 'SUV', erstzulassung: '2022-06', kilometer: 33400,
      kraftstoff: 'Elektro', getriebe: 'Automatik', leistungKw: 168, farbe: 'Gravity Gold matt', tueren: 5, sitze: 5, vorbesitzer: 1, hu: '2027-06', unfallfrei: true, scheckheft: true,
      garantieMonate: 60, preis: 34900, preisTyp: 'festpreis', mwstAusweisbar: true, bilder: [img('cp24-ioniq5')],
      ausstattung: ['800-Volt-Laden', 'Wärmepumpe', 'Head-up-Display AR', 'Relaxsitze', 'Bose Sound', 'V2L Adapter'],
      beschreibung: 'Herstellergarantie bis 2030, Batteriegarantie 8 Jahre. Lädt in 18 Minuten von 10 auf 80 %.',
      anbieterTyp: 'haendler', anbieterId: 'h-emobil', plz: '85748', ort: 'Garching', promotion: 'highlight', tage: 1 }, r),
    fz('fz-fiat500', { marke: 'Fiat', modell: '500', variante: '1.0 Hybrid Dolcevita', kategorie: 'pkw', karosserie: 'Kleinwagen', erstzulassung: '2021-09', kilometer: 19200,
      kraftstoff: 'Hybrid (Benzin)', getriebe: 'Schaltgetriebe', leistungKw: 51, farbe: 'Mintgrün', tueren: 3, sitze: 4, vorbesitzer: 1, hu: '2027-09', unfallfrei: true, scheckheft: true,
      preis: 11990, preisTyp: 'festpreis', mwstAusweisbar: false, bilder: [img('cp24-fiat500')], ausstattung: ['Glasdach', 'Klimaanlage', 'Einparkhilfe', 'Apple CarPlay'],
      beschreibung: 'Wenig gefahren, Garagenwagen. Perfekt für die Stadt.',
      anbieterTyp: 'haendler', anbieterId: 'h-isartal', plz: '82515', ort: 'Wolfratshausen', tage: 13 }, r),
    fz('fz-vklasse', { marke: 'Mercedes-Benz', modell: 'V-Klasse', variante: 'V 250 d Avantgarde lang', kategorie: 'transporter', karosserie: 'Van', erstzulassung: '2020-03', kilometer: 98400,
      kraftstoff: 'Diesel', getriebe: 'Automatik', leistungKw: 140, farbe: 'Obsidianschwarz metallic', tueren: 5, sitze: 7, vorbesitzer: 1, hu: '2027-03', unfallfrei: true, scheckheft: true,
      preis: 44500, preisTyp: 'vb', mwstAusweisbar: true, bilder: [img('cp24-vklasse')], ausstattung: ['7 Sitze Einzelsitze', 'Elektrische Schiebetüren', 'Burmester', 'AHK 2,5 t', 'Standheizung', 'Distronic'],
      beschreibung: 'Familien- oder Shuttlefahrzeug, 7 Einzelsitze, beide Schiebetüren elektrisch.',
      anbieterTyp: 'haendler', anbieterId: 'h-ammersee', plz: '82211', ort: 'Herrsching', tage: 10 }, r),
    fz('fz-yaris', { marke: 'Toyota', modell: 'Yaris', variante: '1.5 Hybrid Team D', kategorie: 'pkw', karosserie: 'Kleinwagen', erstzulassung: '2020-11', kilometer: 52100,
      kraftstoff: 'Hybrid (Benzin)', getriebe: 'Automatik', leistungKw: 85, farbe: 'Tokyo Red / Schwarz', tueren: 5, sitze: 5, vorbesitzer: 1, hu: '2026-11', unfallfrei: true, scheckheft: true,
      preis: 14490, preisTyp: 'festpreis', mwstAusweisbar: false, bilder: [img('cp24-yaris')], ausstattung: ['Rückfahrkamera', 'Klimaautomatik', 'Spurhalteassistent', 'Sitzheizung'],
      beschreibung: 'Sparsamer Hybrid mit Toyota Relax Garantie möglich.',
      anbieterTyp: 'haendler', anbieterId: 'h-brunner', plz: '85221', ort: 'Dachau', tage: 4 }, r),
    fz('fz-gs', { marke: 'BMW', modell: 'R 1250 GS', variante: 'Adventure Style HP', kategorie: 'motorrad', karosserie: 'Motorrad', erstzulassung: '2021-04', kilometer: 18200,
      kraftstoff: 'Benzin', getriebe: 'Schaltgetriebe', leistungKw: 100, farbe: 'Lightwhite / Racing Blue', vorbesitzer: 1, hu: '2027-04', unfallfrei: true, scheckheft: true,
      preis: 18990, preisTyp: 'vb', mwstAusweisbar: false, bilder: [img('cp24-gs')], ausstattung: ['Komfortpaket', 'Tourenpaket', 'Alukoffer', 'Schaltassistent Pro', 'Heizgriffe'],
      beschreibung: 'Reisefertig mit Alukoffern. Inspektion neu, Reifen neu.',
      anbieterTyp: 'privat', anbieterId: 'u-thomas', plz: '80796', ort: 'München', tage: 15 }, r),
    // Ein Entwurf und ein Inserat in Prüfung für Verkäuferkonto und Moderation
    fz('fz-entwurf', { marke: 'Volkswagen', modell: 'Polo', variante: '1.0 TSI Comfortline', kategorie: 'pkw', karosserie: 'Kleinwagen', erstzulassung: '2019-02', kilometer: 61000,
      kraftstoff: 'Benzin', getriebe: 'Schaltgetriebe', leistungKw: 70, farbe: 'Silber', tueren: 5, sitze: 5, vorbesitzer: 1, hu: '2027-02', unfallfrei: true, scheckheft: false,
      preis: 12500, preisTyp: 'vb', mwstAusweisbar: false, bilder: [], ausstattung: ['Klimaanlage', 'Einparkhilfe'], beschreibung: '',
      anbieterTyp: 'privat', anbieterId: 'u-thomas', plz: '80796', ort: 'München', status: 'entwurf', tage: 1 }, r),
    fz('fz-pruefung', { marke: 'Audi', modell: 'A3', variante: 'Sportback 35 TFSI', kategorie: 'pkw', karosserie: 'Kleinwagen', erstzulassung: '2020-06', kilometer: 48000,
      kraftstoff: 'Benzin', getriebe: 'Automatik', leistungKw: 110, farbe: 'Gletscherweiß', tueren: 5, sitze: 5, vorbesitzer: 1, hu: '2026-06', unfallfrei: true, scheckheft: true,
      preis: 9990, preisTyp: 'festpreis', mwstAusweisbar: false, bilder: [], ausstattung: ['Virtual Cockpit'], beschreibung: 'Sehr günstig, nur Vorkasse, Fahrzeug steht im Ausland.',
      anbieterTyp: 'privat', anbieterId: 'u-sophie', plz: '81737', ort: 'München', status: 'pruefung', quelle: 'ki-assistent', tage: 0 }, r),
  ]
}

/* ---------- Leads (Ankauf und Vermittlung) ---------- */
const LEAD_POOL: { marke: string; modell: string; variante: string; kraftstoff: Kraftstoff; getriebe: Getriebe; kw: number }[] = [
  { marke: 'Volkswagen', modell: 'Golf', variante: '1.5 TSI Life', kraftstoff: 'Benzin', getriebe: 'Schaltgetriebe', kw: 96 },
  { marke: 'Volkswagen', modell: 'Passat', variante: 'Variant 2.0 TDI', kraftstoff: 'Diesel', getriebe: 'Automatik', kw: 110 },
  { marke: 'Volkswagen', modell: 'Tiguan', variante: '2.0 TDI 4Motion', kraftstoff: 'Diesel', getriebe: 'Automatik', kw: 140 },
  { marke: 'BMW', modell: '1er', variante: '118i Sport Line', kraftstoff: 'Benzin', getriebe: 'Automatik', kw: 103 },
  { marke: 'BMW', modell: '3er', variante: '330e Limousine', kraftstoff: 'Plug-in-Hybrid', getriebe: 'Automatik', kw: 215 },
  { marke: 'BMW', modell: 'X3', variante: 'xDrive20d', kraftstoff: 'Diesel', getriebe: 'Automatik', kw: 140 },
  { marke: 'Audi', modell: 'A3', variante: 'Sportback 30 TDI', kraftstoff: 'Diesel', getriebe: 'Schaltgetriebe', kw: 85 },
  { marke: 'Audi', modell: 'A6', variante: 'Avant 40 TDI', kraftstoff: 'Diesel', getriebe: 'Automatik', kw: 150 },
  { marke: 'Audi', modell: 'Q5', variante: '40 TDI quattro', kraftstoff: 'Diesel', getriebe: 'Automatik', kw: 150 },
  { marke: 'Mercedes-Benz', modell: 'A-Klasse', variante: 'A 180', kraftstoff: 'Benzin', getriebe: 'Automatik', kw: 100 },
  { marke: 'Mercedes-Benz', modell: 'E-Klasse', variante: 'E 220 d', kraftstoff: 'Diesel', getriebe: 'Automatik', kw: 143 },
  { marke: 'Mercedes-Benz', modell: 'GLC', variante: '300 e 4MATIC', kraftstoff: 'Plug-in-Hybrid', getriebe: 'Automatik', kw: 235 },
  { marke: 'Opel', modell: 'Astra', variante: '1.2 Turbo', kraftstoff: 'Benzin', getriebe: 'Schaltgetriebe', kw: 96 },
  { marke: 'Ford', modell: 'Focus', variante: 'Turnier 1.0 EcoBoost', kraftstoff: 'Benzin', getriebe: 'Schaltgetriebe', kw: 92 },
  { marke: 'Ford', modell: 'Kuga', variante: '2.5 PHEV', kraftstoff: 'Plug-in-Hybrid', getriebe: 'Automatik', kw: 165 },
  { marke: 'Skoda', modell: 'Fabia', variante: '1.0 TSI Ambition', kraftstoff: 'Benzin', getriebe: 'Schaltgetriebe', kw: 70 },
  { marke: 'Skoda', modell: 'Kodiaq', variante: '2.0 TDI 4x4', kraftstoff: 'Diesel', getriebe: 'Automatik', kw: 147 },
  { marke: 'Seat', modell: 'Leon', variante: 'ST 1.5 eTSI', kraftstoff: 'Hybrid (Benzin)', getriebe: 'Automatik', kw: 110 },
  { marke: 'Toyota', modell: 'RAV4', variante: '2.5 Hybrid', kraftstoff: 'Hybrid (Benzin)', getriebe: 'Automatik', kw: 160 },
  { marke: 'Toyota', modell: 'Corolla', variante: 'Touring Sports Hybrid', kraftstoff: 'Hybrid (Benzin)', getriebe: 'Automatik', kw: 90 },
  { marke: 'Tesla', modell: 'Model Y', variante: 'Long Range', kraftstoff: 'Elektro', getriebe: 'Automatik', kw: 378 },
  { marke: 'Hyundai', modell: 'Tucson', variante: '1.6 T-GDI', kraftstoff: 'Hybrid (Benzin)', getriebe: 'Automatik', kw: 132 },
  { marke: 'Kia', modell: 'Sportage', variante: '1.6 T-GDI', kraftstoff: 'Benzin', getriebe: 'Schaltgetriebe', kw: 110 },
  { marke: 'Renault', modell: 'Clio', variante: 'TCe 90', kraftstoff: 'Benzin', getriebe: 'Schaltgetriebe', kw: 67 },
  { marke: 'Peugeot', modell: '208', variante: 'PureTech 100', kraftstoff: 'Benzin', getriebe: 'Schaltgetriebe', kw: 74 },
  { marke: 'Porsche', modell: 'Macan', variante: 'S', kraftstoff: 'Benzin', getriebe: 'Automatik', kw: 280 },
  { marke: 'Volkswagen', modell: 'Caddy', variante: 'Maxi 2.0 TDI', kraftstoff: 'Diesel', getriebe: 'Schaltgetriebe', kw: 90 },
  { marke: 'Mercedes-Benz', modell: 'Sprinter', variante: '316 CDI Kasten', kraftstoff: 'Diesel', getriebe: 'Schaltgetriebe', kw: 120 },
]
const VORNAMEN = ['Anna', 'Lukas', 'Julia', 'Maximilian', 'Sarah', 'Felix', 'Laura', 'Jonas', 'Katharina', 'Tobias', 'Lena', 'Florian', 'Marie', 'Sebastian', 'Hannah', 'Patrick', 'Nina', 'Andreas', 'Elif', 'Markus', 'Sabine', 'Ali', 'Christina', 'Michael']
const NACHNAMEN = ['Müller', 'Schmid', 'Huber', 'Wagner', 'Bauer', 'Maier', 'Hofmann', 'Fischer', 'Weber', 'Gruber', 'Schneider', 'Koch', 'Lehmann', 'Zimmermann', 'Öztürk', 'Krause', 'Brandl', 'Kraus', 'Wolf', 'Lang']
const ORTE: [string, string][] = [
  ['80331', 'München'], ['80796', 'München'], ['81241', 'München'], ['81737', 'München'], ['81379', 'München'], ['80939', 'München'],
  ['85221', 'Dachau'], ['85354', 'Freising'], ['82110', 'Germering'], ['82152', 'Planegg'], ['85540', 'Haar'], ['82515', 'Wolfratshausen'],
  ['85435', 'Erding'], ['82256', 'Fürstenfeldbruck'], ['85716', 'Unterschleißheim'], ['85737', 'Ismaning'], ['82008', 'Unterhaching'], ['82024', 'Taufkirchen'],
]
const QUELLEN: LeadQuelle[] = ['website', 'website', 'google-ads', 'google-ads', 'seo', 'meta', 'empfehlung', 'whatsapp']
const LEAD_BILDER = [img('cp24-octavia'), img('cp24-golf-gti'), img('cp24-a4-avant'), img('cp24-corsa'), img('cp24-yaris'), img('cp24-mini')]

function erzeugeLeads(r: () => number): Lead[] {
  const pick = <T,>(a: readonly T[]) => a[Math.floor(r() * a.length)]!
  const partner = haendler.filter((h) => h.status === 'aktiv' && !h.eigenbetrieb)
  const leads: Lead[] = []
  const anzahl = 64
  for (let i = 0; i < anzahl; i++) {
    const nr = 1000 + i + 1
    // ältere Leads zuerst, die neuesten am Ende
    const alterTage = Math.max(0, Math.round((anzahl - i) * 1.6 + r() * 2 - 1.5))
    const erstellt = vor(alterTage, Math.floor(r() * 10))
    const m = pick(LEAD_POOL)
    const jahr = 2014 + Math.floor(r() * 10)
    const ezStr = `${jahr}-${String(1 + Math.floor(r() * 12)).padStart(2, '0')}`
    const kmStand = Math.round(((2026 - jahr) * (9000 + r() * 14000)) / 100) * 100
    const zustand = pick(['sehr gut', 'gut', 'gut', 'gut', 'gebraucht', 'gebraucht', 'reparaturbedürftig'] as const)
    const unfallfrei = r() > 0.15
    const scheckheft = r() > 0.3
    const fahrzeug: LeadFahrzeug = {
      marke: m.marke, modell: m.modell, variante: m.variante, erstzulassung: ezStr, kilometer: Math.max(8000, kmStand), kraftstoff: m.kraftstoff, getriebe: m.getriebe,
      leistungKw: m.kw, farbe: pick(['Schwarz', 'Weiß', 'Silber', 'Grau', 'Blau', 'Rot']), vorbesitzer: 1 + Math.floor(r() * 3), unfallfrei, scheckheft,
      hu: `${2026 + Math.floor(r() * 2)}-${String(1 + Math.floor(r() * 12)).padStart(2, '0')}`, zustand,
      maengel: zustand === 'reparaturbedürftig' ? 'Kupplung rutscht, Delle hinten links' : zustand === 'gebraucht' ? 'Kratzer Stoßstange' : undefined,
      ausstattung: ['Klimaautomatik', 'Navigationssystem', 'Sitzheizung'].filter(() => r() > 0.3),
      bilder: r() > 0.35 ? [pick(LEAD_BILDER)] : [],
    }
    const schaetzung = schaetzePreis(fahrzeug)
    const wunsch: VerkaufsWunsch = pick(['sofortverkauf', 'sofortverkauf', 'sofortverkauf', 'vermittlung', 'vermittlung', 'inserat'])
    const [plz, ort] = pick(ORTE)
    const vorname = pick(VORNAMEN)
    const nachname = pick(NACHNAMEN)

    // Status nach Alter: neue Leads sind offen, alte sind abgeschlossen
    let status: LeadStatus
    if (alterTage < 1) status = pick(['neu', 'neu', 'zugewiesen'] as const)
    else if (alterTage < 4) status = pick(['zugewiesen', 'kontaktiert', 'kontaktiert', 'besichtigung'] as const)
    else if (alterTage < 10) status = pick(['kontaktiert', 'besichtigung', 'angebot', 'angebot', 'angekauft', 'verloren'] as const)
    else status = pick(['angekauft', 'angekauft', 'angekauft', 'vermittelt', 'verloren', 'verloren'] as const)

    // Zuweisung: Sofortverkauf zuerst an den Eigenbetrieb, sonst an passenden Partner
    let haendlerId: string | undefined
    if (status !== 'neu') {
      if (wunsch === 'sofortverkauf' && r() > 0.3) haendlerId = 'h-cp24'
      else if (m.kraftstoff === 'Elektro') haendlerId = 'h-emobil'
      else if (m.marke === 'Porsche') haendlerId = 'h-kontor'
      else if (m.modell === 'Sprinter' || m.modell === 'Caddy') haendlerId = 'h-ammersee'
      else if (m.marke === 'BMW') haendlerId = r() > 0.5 ? 'h-amper' : 'h-cp24'
      else haendlerId = pick(partner).id
    }
    const verlauf: Ereignis[] = [{ id: `e-${nr}-1`, zeit: erstellt, typ: 'eingang', text: `Anfrage über ${quelleText(QUELLEN[i % QUELLEN.length]!)} eingegangen` }]
    if (haendlerId) verlauf.push({ id: `e-${nr}-2`, zeit: vor(alterTage, -1), typ: 'zuweisung', text: `Automatisch zugewiesen an ${haendler.find((h) => h.id === haendlerId)!.firma}` })
    const angebote = []
    if (['angebot', 'angekauft', 'vermittelt'].includes(status) && haendlerId) {
      const betrag = Math.round((schaetzung.min + (schaetzung.max - schaetzung.min) * r()) / 100) * 100
      angebote.push({ id: `a-${nr}`, haendlerId, betrag, gueltigBis: vor(alterTage - 3), status: status === 'angebot' ? ('offen' as const) : ('angenommen' as const), erstelltAm: vor(Math.max(0, alterTage - 1)),
        nachricht: 'Gerne holen wir das Fahrzeug kostenlos bei dir ab und übernehmen die Abmeldung.' })
      verlauf.push({ id: `e-${nr}-3`, zeit: vor(Math.max(0, alterTage - 1)), typ: 'angebot', text: `Angebot über ${betrag.toLocaleString('de-DE')} € abgegeben` })
    }
    if (status === 'angekauft' || status === 'vermittelt') verlauf.push({ id: `e-${nr}-4`, zeit: vor(Math.max(0, alterTage - 2)), typ: 'status', text: status === 'angekauft' ? 'Fahrzeug angekauft' : 'Verkauf erfolgreich vermittelt' })
    if (status === 'verloren') verlauf.push({ id: `e-${nr}-4`, zeit: vor(Math.max(0, alterTage - 2)), typ: 'status', text: 'Als verloren markiert' })

    leads.push({
      id: `CP-24-${nr}`, erstelltAm: erstellt, quelle: QUELLEN[i % QUELLEN.length]!,
      verkaeufer: { name: `${vorname} ${nachname}`, email: `${vorname.toLowerCase()}.${nachname.toLowerCase().replace('ü', 'ue').replace('ö', 'oe')}@mail.demo`,
        telefon: `01${50 + Math.floor(r() * 30)} ${Math.floor(1000000 + r() * 8999999)}`, plz, ort },
      fahrzeug, wunsch, preisvorstellung: r() > 0.4 ? Math.round((schaetzung.max * (1 + r() * 0.15)) / 500) * 500 : undefined,
      schaetzung, status, haendlerId, zugewiesenAm: haendlerId ? vor(alterTage, -1) : undefined, angebote, notizen: [], verlauf,
      verlustGrund: status === 'verloren' ? pick(['Preisvorstellung zu hoch', 'Privat verkauft', 'Nicht erreichbar', 'Fahrzeug in Zahlung gegeben']) : undefined,
      ankaufpreis: status === 'angekauft' ? angebote[0]?.betrag : undefined,
    })
  }

  // Handverlesener Lead von Thomas Berger (Verkäuferkonto) mit offenem Angebot
  const tf: LeadFahrzeug = { marke: 'Volkswagen', modell: 'Golf', variante: '2.0 TDI Highline', erstzulassung: '2018-06', kilometer: 98500, kraftstoff: 'Diesel', getriebe: 'Automatik',
    leistungKw: 110, farbe: 'Indiumgrau', vorbesitzer: 1, unfallfrei: true, scheckheft: true, hu: '2026-06', zustand: 'gut',
    ausstattung: ['Navigationssystem', 'Sitzheizung', 'Adaptive Cruise Control', 'Rückfahrkamera'], bilder: [img('cp24-golf-gti'), img('cp24-octavia')] }
  leads.push({
    id: 'CP-24-1099', erstelltAm: vor(2, 3), quelle: 'website', verkaeufer: { nutzerId: 'u-thomas', name: 'Thomas Berger', email: 'thomas.berger@mail.demo', telefon: '0151 2345 6789', plz: '80796', ort: 'München' },
    fahrzeug: tf, wunsch: 'sofortverkauf', preisvorstellung: 15500, schaetzung: schaetzePreis(tf), status: 'angebot', haendlerId: 'h-cp24', zugewiesenAm: vor(2, 2),
    angebote: [{ id: 'a-1099', haendlerId: 'h-cp24', betrag: 14800, gueltigBis: inTagen(3, 18), status: 'offen', erstelltAm: vor(0, 20),
      nachricht: 'Hallo Herr Berger, nach der Besichtigung bieten wir 14.800 €. Abholung und Abmeldung übernehmen wir kostenlos, Auszahlung sofort per Echtzeitüberweisung.' }],
    terminId: 't-1', notizen: [{ id: 'n-1', autorId: 'u-daniel', text: 'Kunde sehr freundlich, Fahrzeug wie beschrieben. Leichte Steinschläge Front.', erstelltAm: vor(1, 2) }],
    verlauf: [
      { id: 'e-1099-1', zeit: vor(2, 3), typ: 'eingang', text: 'Anfrage über die Website eingegangen' },
      { id: 'e-1099-2', zeit: vor(2, 2), typ: 'zuweisung', text: 'Regel "Eigenankauf zuerst": zugewiesen an CarPark24 Ankaufzentrum' },
      { id: 'e-1099-3', zeit: vor(2, 1), typ: 'status', text: 'Daniel Roth hat den Verkäufer angerufen' },
      { id: 'e-1099-4', zeit: vor(1, 4), typ: 'termin', text: 'Besichtigung in München-Schwabing durchgeführt' },
      { id: 'e-1099-5', zeit: vor(0, 20), typ: 'angebot', text: 'Angebot über 14.800 € abgegeben' },
    ],
  })
  // Zwei ganz frische Leads ohne Zuweisung für die Admin-Verteilung
  for (const [nr, m, plzOrt, wunsch, stunden] of [
    [1100, LEAD_POOL[5]!, ORTE[3]!, 'sofortverkauf', 1],
    [1101, LEAD_POOL[20]!, ORTE[14]!, 'vermittlung', 0.3],
  ] as const) {
    const f: LeadFahrzeug = { marke: m.marke, modell: m.modell, variante: m.variante, erstzulassung: '2021-04', kilometer: 54000, kraftstoff: m.kraftstoff, getriebe: m.getriebe,
      leistungKw: m.kw, farbe: 'Schwarz', vorbesitzer: 1, unfallfrei: true, scheckheft: true, hu: '2027-04', zustand: 'sehr gut', ausstattung: ['Navigationssystem', 'Head-up-Display'], bilder: [] }
    leads.push({ id: `CP-24-${nr}`, erstelltAm: vor(0, stunden), quelle: 'google-ads', verkaeufer: { name: nr === 1100 ? 'Katrin Lechner' : 'Yusuf Demir', email: 'kunde@mail.demo', telefon: '0171 444 5566', plz: plzOrt[0], ort: plzOrt[1] },
      fahrzeug: f, wunsch, schaetzung: schaetzePreis(f), status: 'neu', angebote: [], notizen: [],
      verlauf: [{ id: `e-${nr}-1`, zeit: vor(0, stunden), typ: 'eingang', text: 'Anfrage über Google Ads eingegangen' }] })
  }
  return leads
}

function quelleText(q: LeadQuelle) {
  return { website: 'die Website', 'google-ads': 'Google Ads', meta: 'Instagram/Facebook', seo: 'die Google-Suche', empfehlung: 'eine Empfehlung', whatsapp: 'WhatsApp' }[q]
}

/* ---------- Termine ---------- */
function erzeugeTermine(): Termin[] {
  return [
    { id: 't-1', haendlerId: 'h-cp24', leadId: 'CP-24-1099', titel: 'Besichtigung VW Golf (Berger)', typ: 'besichtigung', start: vor(1, 4), dauerMin: 45, ort: 'München-Schwabing, beim Kunden', status: 'erledigt' },
    { id: 't-2', haendlerId: 'h-cp24', titel: 'Abholung BMW 118i (Huber)', typ: 'abholung', start: inTagen(0, 16, 30), dauerMin: 60, ort: 'Planegg', status: 'bestaetigt' },
    { id: 't-3', haendlerId: 'h-cp24', titel: 'Besichtigung Audi A6 Avant', typ: 'besichtigung', start: inTagen(1, 10, 0), dauerMin: 45, ort: 'Ankaufzentrum München', status: 'bestaetigt' },
    { id: 't-4', haendlerId: 'h-cp24', titel: 'Rückruf Tiguan Verkäufer', typ: 'telefonat', start: inTagen(1, 14, 0), dauerMin: 15, ort: 'Telefon', status: 'geplant' },
    { id: 't-5', haendlerId: 'h-cp24', titel: 'Besichtigung Mercedes E 220 d', typ: 'besichtigung', start: inTagen(2, 11, 30), dauerMin: 45, ort: 'Haar, beim Kunden', status: 'geplant' },
    { id: 't-6', haendlerId: 'h-cp24', titel: 'Probefahrt C 220 d T-Modell', typ: 'probefahrt', start: inTagen(3, 17, 0), dauerMin: 30, ort: 'Ankaufzentrum München', status: 'bestaetigt' },
    { id: 't-7', haendlerId: 'h-cp24', titel: 'Abholung Skoda Fabia', typ: 'abholung', start: inTagen(4, 9, 0), dauerMin: 60, ort: 'Unterschleißheim', status: 'geplant' },
    { id: 't-8', haendlerId: 'h-isartal', titel: 'Besichtigung Passat Variant', typ: 'besichtigung', start: inTagen(1, 15, 0), dauerMin: 45, ort: 'Wolfratshausen', status: 'bestaetigt' },
    { id: 't-9', haendlerId: 'h-isartal', titel: 'Probefahrt Golf GTI', typ: 'probefahrt', start: inTagen(2, 10, 0), dauerMin: 30, ort: 'Autohaus Isartal', status: 'geplant' },
  ]
}

/* ---------- Provisionen und Abrechnung ---------- */
function erzeugeProvisionen(leads: Lead[]): Provision[] {
  const out: Provision[] = []
  let nr = 1
  for (const l of leads) {
    if (!l.haendlerId || l.haendlerId === 'h-cp24') continue
    if (l.status !== 'angekauft' && l.status !== 'vermittelt') continue
    const h = haendler.find((x) => x.id === l.haendlerId)!
    const p = pakete.find((x) => x.id === h.paketId)!
    const alt = (Date.now() - new Date(l.erstelltAm).getTime()) / 86400000
    out.push({ id: `pv-${nr}`, haendlerId: h.id, leadId: l.id, art: 'erfolgsprovision', beschreibung: `Erfolgsprovision ${l.fahrzeug.marke} ${l.fahrzeug.modell} (${l.id})`,
      betrag: p.erfolgsprovision, datum: l.verlauf.at(-1)!.zeit, status: alt > 35 ? 'bezahlt' : alt > 12 ? 'abgerechnet' : 'offen', rechnungsNr: alt > 12 ? `RE-2026-${String(400 + nr).padStart(4, '0')}` : undefined })
    nr++
  }
  for (const h of haendler.filter((x) => !x.eigenbetrieb && x.status === 'aktiv')) {
    const p = pakete.find((x) => x.id === h.paketId)!
    for (let m = 0; m < 3; m++) {
      out.push({ id: `pv-${nr}`, haendlerId: h.id, art: 'abo', beschreibung: `Paket ${p.name}, Monatsgebühr`, betrag: p.preis, datum: vor(m * 30 + 1),
        status: m === 0 ? 'abgerechnet' : 'bezahlt', rechnungsNr: `RE-2026-${String(400 + nr).padStart(4, '0')}` })
      nr++
    }
  }
  return out.sort((a, b) => b.datum.localeCompare(a.datum))
}

/* ---------- Verteilregeln ---------- */
export const verteilregeln: Verteilregel[] = [
  { id: 'r-1', name: 'Eigenankauf zuerst', aktiv: true, prioritaet: 1, modus: 'eigenankauf-zuerst', kriterien: { radiusKm: 60, wunsch: ['sofortverkauf'] },
    haendlerIds: ['h-cp24'], annahmeFristStunden: 4 },
  { id: 'r-2', name: 'Sportwagen und Premium ab 60.000 €', aktiv: true, prioritaet: 2, modus: 'exklusiv', kriterien: { minWert: 60000 }, haendlerIds: ['h-kontor'], annahmeFristStunden: 12 },
  { id: 'r-3', name: 'Elektro und Plug-in', aktiv: true, prioritaet: 3, modus: 'exklusiv', kriterien: { kraftstoffe: ['Elektro', 'Plug-in-Hybrid'] }, haendlerIds: ['h-emobil'], annahmeFristStunden: 12 },
  { id: 'r-4', name: 'BMW und MINI', aktiv: true, prioritaet: 4, modus: 'naechster-haendler', kriterien: { marken: ['BMW', 'MINI'], radiusKm: 50 }, haendlerIds: ['h-amper', 'h-cp24'], annahmeFristStunden: 8 },
  { id: 'r-5', name: 'Netzwerk im Rundlauf', aktiv: true, prioritaet: 9, modus: 'rundlauf', kriterien: { radiusKm: 80 }, haendlerIds: ['h-isartal', 'h-brunner', 'h-amper', 'h-ammersee'], annahmeFristStunden: 8 },
  { id: 'r-6', name: 'Mängelfahrzeuge an Export', aktiv: false, prioritaet: 5, modus: 'exklusiv', kriterien: { maxWert: 4000 }, haendlerIds: ['h-brunner'], annahmeFristStunden: 24 },
]

/* ---------- Nachrichten ---------- */
function erzeugeKonversationen(): Konversation[] {
  return [
    { id: 'k-1', betreff: 'Porsche 911 Carrera', fahrzeugId: 'fz-911', teilnehmer: ['u-thomas', 'u-felix'], nachrichten: [
      { id: 'm1', vonId: 'u-thomas', text: 'Hallo, ist der 911 noch verfügbar? Wäre eine Probefahrt am Samstag möglich?', zeit: vor(1, 6), gelesen: true },
      { id: 'm2', vonId: 'u-felix', text: 'Hallo Herr Berger, ja, das Fahrzeug ist verfügbar. Samstag 11 Uhr würde passen.', zeit: vor(1, 4), gelesen: true },
      { id: 'm3', vonId: 'u-thomas', text: 'Perfekt, dann bis Samstag. Nehmen Sie meinen Golf in Zahlung?', zeit: vor(0, 5), gelesen: true },
      { id: 'm4', vonId: 'u-felix', text: 'Gerne, bringen Sie den Fahrzeugschein mit, dann machen wir Ihnen direkt ein Angebot.', zeit: vor(0, 3), gelesen: false },
    ] },
    { id: 'k-2', betreff: 'Ankauf VW Golf (CP-24-1099)', leadId: 'CP-24-1099', teilnehmer: ['u-thomas', 'u-daniel'], nachrichten: [
      { id: 'm5', vonId: 'u-daniel', text: 'Hallo Herr Berger, danke für Ihre Anfrage. Passt Ihnen eine Besichtigung morgen um 17 Uhr?', zeit: vor(2, 1), gelesen: true },
      { id: 'm6', vonId: 'u-thomas', text: 'Ja, gerne. Adresse wie angegeben in Schwabing.', zeit: vor(2, 0), gelesen: true },
      { id: 'm7', vonId: 'u-daniel', text: 'Unser Angebot steht jetzt in Ihrem Konto. Es gilt bis Freitag.', zeit: vor(0, 20), gelesen: false },
    ] },
    { id: 'k-3', betreff: 'Skoda Octavia Combi', fahrzeugId: 'fz-octavia', teilnehmer: ['u-thomas', 'u-laura'], nachrichten: [
      { id: 'm8', vonId: 'u-laura', text: 'Hi, wäre beim Preis noch etwas möglich? Ich könnte morgen vorbeikommen.', zeit: vor(0, 9), gelesen: false },
    ] },
    { id: 'k-4', betreff: 'Lead CP-24-1062', teilnehmer: ['u-stefan', 'u-admin'], nachrichten: [
      { id: 'm9', vonId: 'u-stefan', text: 'Der Verkäufer ist seit drei Tagen nicht erreichbar. Kann der Lead zurück in den Pool?', zeit: vor(1, 2), gelesen: true },
      { id: 'm10', vonId: 'u-admin', text: 'Erledigt, Lead ist wieder frei und ohne Kontingent-Abzug.', zeit: vor(1, 1), gelesen: true },
    ] },
  ]
}

/* ---------- Komplette Datenbank ---------- */
export function erzeugeDatenbank(): Datenbank {
  const r = prng(2424)
  const leads = erzeugeLeads(r)
  return {
    version: DB_VERSION,
    nutzer,
    haendler,
    fahrzeuge: erzeugeFahrzeuge(r),
    leads,
    termine: erzeugeTermine(),
    provisionen: erzeugeProvisionen(leads),
    pakete,
    verteilregeln,
    konversationen: erzeugeKonversationen(),
    protokoll: [
      { id: 'pr-1', zeit: vor(0, 0.5), nutzerId: 'u-admin', aktion: 'Lead manuell zugewiesen', objekt: 'CP-24-1097 an Autohaus Isartal' },
      { id: 'pr-2', zeit: vor(0, 3), nutzerId: 'u-admin', aktion: 'Inserat freigegeben', objekt: 'fz-ioniq5' },
      { id: 'pr-3', zeit: vor(1, 1), nutzerId: 'u-admin', aktion: 'Lead zurück in den Pool', objekt: 'CP-24-1062' },
      { id: 'pr-4', zeit: vor(2), nutzerId: 'u-admin', aktion: 'Händler registriert', objekt: 'Autoparadies Erding' },
      { id: 'pr-5', zeit: vor(3), nutzerId: 'u-admin', aktion: 'Verteilregel geändert', objekt: 'Netzwerk im Rundlauf: Radius 80 km' },
    ],
    merkliste: { 'u-thomas': ['fz-911', 'fz-rs6', 'fz-california'], gast: [] },
    einstellungen: { plattformName: 'CarPark24', standardRadiusKm: 60, annahmeFristStunden: 8, autoFreigabeInserate: false, privatInserateKostenlos: true, waehrung: 'EUR' },
  }
}
