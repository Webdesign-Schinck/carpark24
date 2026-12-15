/* Wiederverwendbare Lese-Helfer. In Komponenten: useDb(db => aktiveFahrzeuge(db)) usw. */
import type { Datenbank, Fahrzeug, Lead } from '@/data/types'

export const aktiveFahrzeuge = (db: Datenbank) =>
  db.fahrzeuge
    .filter((f) => f.status === 'aktiv')
    .sort((a, b) => promoRang(b) - promoRang(a) || b.erstelltAm.localeCompare(a.erstelltAm))

const promoRang = (f: Fahrzeug) => (f.promotion === 'top' ? 2 : f.promotion === 'highlight' ? 1 : 0)

export const fahrzeugById = (db: Datenbank, id: string) => db.fahrzeuge.find((f) => f.id === id)
export const haendlerById = (db: Datenbank, id?: string) => db.haendler.find((h) => h.id === id)
export const haendlerBySlug = (db: Datenbank, slug: string) => db.haendler.find((h) => h.slug === slug)
export const nutzerById = (db: Datenbank, id?: string) => db.nutzer.find((n) => n.id === id)
export const leadById = (db: Datenbank, id: string) => db.leads.find((l) => l.id === id)
export const paketById = (db: Datenbank, id: string) => db.pakete.find((p) => p.id === id)

/** Anzeigename und Typ des Anbieters eines Inserats */
export function anbieter(db: Datenbank, f: Fahrzeug) {
  if (f.anbieterTyp === 'haendler') {
    const h = haendlerById(db, f.anbieterId)
    return { name: h?.firma ?? 'Händler', typ: 'Händler' as const, haendler: h, nutzer: undefined }
  }
  const n = nutzerById(db, f.anbieterId)
  return { name: n ? `${n.vorname} ${n.nachname[0]}.` : 'Privat', typ: 'Privat' as const, haendler: undefined, nutzer: n }
}

/** Ansprechpartner-Nutzer eines Händlers (für Chat) */
export const nutzerVonHaendler = (db: Datenbank, haendlerId: string) => db.nutzer.find((n) => n.haendlerId === haendlerId)

export const fahrzeugeVonHaendler = (db: Datenbank, haendlerId: string) =>
  db.fahrzeuge.filter((f) => f.anbieterTyp === 'haendler' && f.anbieterId === haendlerId)

export const leadsVonHaendler = (db: Datenbank, haendlerId: string) =>
  db.leads.filter((l) => l.haendlerId === haendlerId).sort((a, b) => b.erstelltAm.localeCompare(a.erstelltAm))

export const offeneLeadStatus: Lead['status'][] = ['neu', 'zugewiesen', 'kontaktiert', 'besichtigung', 'angebot']
export const istOffen = (l: Lead) => offeneLeadStatus.includes(l.status)

export const ungeleseneNachrichten = (db: Datenbank, nutzerId: string) =>
  db.konversationen
    .filter((k) => k.teilnehmer.includes(nutzerId))
    .reduce((n, k) => n + k.nachrichten.filter((m) => m.vonId !== nutzerId && !m.gelesen).length, 0)

/** Kennzahlen für Dashboards (Zeitraum in Tagen) */
export function leadKennzahlen(leads: Lead[], tage = 30) {
  const grenze = Date.now() - tage * 86400000
  const imZeitraum = leads.filter((l) => new Date(l.erstelltAm).getTime() >= grenze)
  const abgeschlossen = imZeitraum.filter((l) => l.status === 'angekauft' || l.status === 'vermittelt')
  const entschieden = imZeitraum.filter((l) => ['angekauft', 'vermittelt', 'verloren'].includes(l.status))
  return {
    anzahl: imZeitraum.length,
    offen: leads.filter(istOffen).length,
    abgeschlossen: abgeschlossen.length,
    quote: entschieden.length ? Math.round((abgeschlossen.length / entschieden.length) * 100) : 0,
    ankaufVolumen: abgeschlossen.reduce((s, l) => s + (l.ankaufpreis ?? 0), 0),
  }
}

/** Leads pro Tag für Diagramme */
export function leadsProTag(leads: Lead[], tage = 30) {
  const tage_: { tag: string; anzahl: number; abgeschlossen: number }[] = []
  for (let i = tage - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000)
    const key = d.toISOString().slice(0, 10)
    const anTag = leads.filter((l) => l.erstelltAm.slice(0, 10) === key)
    tage_.push({
      tag: d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }),
      anzahl: anTag.length,
      abgeschlossen: anTag.filter((l) => l.status === 'angekauft' || l.status === 'vermittelt').length,
    })
  }
  return tage_
}
