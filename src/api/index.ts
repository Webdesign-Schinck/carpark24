/* =========================================================
   Demo-API: alle schreibenden Aktionen.
   Jede Funktion entspricht später einem REST-Endpunkt (im Kommentar notiert).
   Komponenten rufen nur diese Funktionen auf, nie mutate() direkt.
   ========================================================= */
import type { Angebot, Fahrzeug, Haendler, Lead, LeadFahrzeug, LeadStatus, Nutzer, Paket, Provision, Termin, Verteilregel, VerkaufsWunsch, LeadQuelle } from '@/data/types'
import { getDb, jetzt, mutate, neueId, warte } from './db'
import { findeHaendler } from './verteilung'
import { schaetzePreis } from '@/lib/bewertung'

export { useDb, getDb, resetDb } from './db'
export { findeHaendler, entfernungKm, geoVonPlz } from './verteilung'

const STATUS_TEXT: Record<LeadStatus, string> = {
  neu: 'Neu', zugewiesen: 'Zugewiesen', kontaktiert: 'Kontaktiert', besichtigung: 'Besichtigung', angebot: 'Angebot', angekauft: 'Angekauft', vermittelt: 'Vermittelt', verloren: 'Verloren',
}
export const leadStatusText = (s: LeadStatus) => STATUS_TEXT[s]

function protokoll(nutzerId: string, aktion: string, objekt: string) {
  mutate((db) => {
    db.protokoll.unshift({ id: neueId('pr'), zeit: jetzt(), nutzerId, aktion, objekt })
  })
}

/* ---------------- Ankauf / Leads ---------------- */

export interface NeuerLead {
  verkaeufer: Lead['verkaeufer']
  fahrzeug: LeadFahrzeug
  wunsch: VerkaufsWunsch
  preisvorstellung?: number
  wunschtermin?: string
  quelle?: LeadQuelle
}

/** POST /api/leads  Ankauf-Funnel absenden. Verteilt den Lead automatisch. */
export async function erstelleLead(input: NeuerLead): Promise<Lead> {
  await warte(900)
  const db = getDb()
  const maxNr = Math.max(1000, ...db.leads.map((l) => Number(l.id.split('-').at(-1)) || 0))
  const zeit = jetzt()
  const lead: Lead = {
    id: `CP-24-${maxNr + 1}`,
    erstelltAm: zeit,
    quelle: input.quelle ?? 'website',
    verkaeufer: input.verkaeufer,
    fahrzeug: input.fahrzeug,
    wunsch: input.wunsch,
    preisvorstellung: input.preisvorstellung,
    schaetzung: schaetzePreis(input.fahrzeug),
    status: 'neu',
    angebote: [],
    notizen: [],
    verlauf: [{ id: neueId('e'), zeit, typ: 'eingang', text: 'Anfrage über die Website eingegangen' }],
  }
  const ergebnis = findeHaendler(db, lead)
  if (ergebnis.haendler) {
    lead.status = 'zugewiesen'
    lead.haendlerId = ergebnis.haendler.id
    lead.zugewiesenAm = zeit
    lead.verlauf.push({ id: neueId('e'), zeit, typ: 'zuweisung', text: `Regel "${ergebnis.regel!.name}": zugewiesen an ${ergebnis.haendler.firma}` })
  }
  if (input.wunschtermin) lead.verlauf.push({ id: neueId('e'), zeit, typ: 'termin', text: `Wunschtermin: ${input.wunschtermin}` })
  mutate((d) => {
    d.leads.push(lead)
  })
  return lead
}

/** PATCH /api/leads/:id/zuweisung */
export async function weiseLeadZu(leadId: string, haendlerId: string, durchNutzerId: string) {
  await warte()
  const h = getDb().haendler.find((x) => x.id === haendlerId)
  mutate((db) => {
    const l = db.leads.find((x) => x.id === leadId)
    if (!l || !h) return
    l.haendlerId = haendlerId
    l.zugewiesenAm = jetzt()
    if (l.status === 'neu') l.status = 'zugewiesen'
    l.verlauf.push({ id: neueId('e'), zeit: jetzt(), typ: 'zuweisung', text: `Manuell zugewiesen an ${h.firma}`, autorId: durchNutzerId })
  })
  protokoll(durchNutzerId, 'Lead manuell zugewiesen', `${leadId} an ${h?.firma}`)
}

/** POST /api/leads/:id/automatisch-verteilen */
export async function verteileAutomatisch(leadId: string, durchNutzerId: string) {
  const db = getDb()
  const lead = db.leads.find((l) => l.id === leadId)
  if (!lead) return null
  const erg = findeHaendler(db, lead)
  if (erg.haendler) await weiseLeadZu(leadId, erg.haendler.id, durchNutzerId)
  return erg
}

/** POST /api/leads/:id/zurueck-in-pool */
export async function leadZurueckInPool(leadId: string, durchNutzerId: string, grund: string) {
  await warte()
  mutate((db) => {
    const l = db.leads.find((x) => x.id === leadId)
    if (!l) return
    l.haendlerId = undefined
    l.status = 'neu'
    l.verlauf.push({ id: neueId('e'), zeit: jetzt(), typ: 'zuweisung', text: `Zurück in den Pool: ${grund}`, autorId: durchNutzerId })
  })
  protokoll(durchNutzerId, 'Lead zurück in den Pool', leadId)
}

/** PATCH /api/leads/:id/status */
export async function setzeLeadStatus(leadId: string, status: LeadStatus, durchNutzerId: string, zusatz?: { verlustGrund?: string; ankaufpreis?: number }) {
  await warte(250)
  mutate((db) => {
    const l = db.leads.find((x) => x.id === leadId)
    if (!l) return
    l.status = status
    if (zusatz?.verlustGrund) l.verlustGrund = zusatz.verlustGrund
    if (zusatz?.ankaufpreis) l.ankaufpreis = zusatz.ankaufpreis
    l.verlauf.push({ id: neueId('e'), zeit: jetzt(), typ: 'status', text: `Status geändert auf "${STATUS_TEXT[status]}"${zusatz?.verlustGrund ? `: ${zusatz.verlustGrund}` : ''}`, autorId: durchNutzerId })
    // Erfolgsprovision automatisch anlegen, wenn ein Partner ankauft oder vermittelt
    if ((status === 'angekauft' || status === 'vermittelt') && l.haendlerId) {
      const h = db.haendler.find((x) => x.id === l.haendlerId)
      const p = h && db.pakete.find((x) => x.id === h.paketId)
      if (h && p && !h.eigenbetrieb && !db.provisionen.some((pv) => pv.leadId === l.id)) {
        db.provisionen.unshift({ id: neueId('pv'), haendlerId: h.id, leadId: l.id, art: 'erfolgsprovision', beschreibung: `Erfolgsprovision ${l.fahrzeug.marke} ${l.fahrzeug.modell} (${l.id})`,
          betrag: p.erfolgsprovision, datum: jetzt(), status: 'offen' })
      }
    }
  })
}

/** POST /api/leads/:id/angebote */
export async function gibAngebot(leadId: string, haendlerId: string, betrag: number, nachricht: string, gueltigTage = 3) {
  await warte()
  const angebot: Angebot = { id: neueId('a'), haendlerId, betrag, nachricht, status: 'offen', erstelltAm: jetzt(), gueltigBis: new Date(Date.now() + gueltigTage * 86400000).toISOString() }
  mutate((db) => {
    const l = db.leads.find((x) => x.id === leadId)
    if (!l) return
    l.angebote.forEach((a) => { if (a.status === 'offen') a.status = 'abgelaufen' })
    l.angebote.push(angebot)
    l.status = 'angebot'
    l.verlauf.push({ id: neueId('e'), zeit: jetzt(), typ: 'angebot', text: `Angebot über ${betrag.toLocaleString('de-DE')} € abgegeben` })
  })
  return angebot
}

/** POST /api/leads/:id/angebote/:angebotId/antwort  (Verkäufer nimmt an oder lehnt ab) */
export async function beantworteAngebot(leadId: string, angebotId: string, annehmen: boolean) {
  await warte()
  mutate((db) => {
    const l = db.leads.find((x) => x.id === leadId)
    const a = l?.angebote.find((x) => x.id === angebotId)
    if (!l || !a) return
    a.status = annehmen ? 'angenommen' : 'abgelehnt'
    l.verlauf.push({ id: neueId('e'), zeit: jetzt(), typ: 'angebot', text: annehmen ? 'Verkäufer hat das Angebot angenommen' : 'Verkäufer hat das Angebot abgelehnt' })
  })
}

/** POST /api/leads/:id/notizen */
export async function notizHinzufuegen(leadId: string, autorId: string, text: string) {
  await warte(200)
  mutate((db) => {
    const l = db.leads.find((x) => x.id === leadId)
    if (!l) return
    l.notizen.unshift({ id: neueId('n'), autorId, text, erstelltAm: jetzt() })
    l.verlauf.push({ id: neueId('e'), zeit: jetzt(), typ: 'notiz', text: 'Notiz hinzugefügt', autorId })
  })
}

/* ---------------- Termine ---------------- */

/** POST /api/termine */
export async function erstelleTermin(t: Omit<Termin, 'id'>) {
  await warte()
  const termin: Termin = { ...t, id: neueId('t') }
  mutate((db) => {
    db.termine.push(termin)
    if (t.leadId) {
      const l = db.leads.find((x) => x.id === t.leadId)
      if (l) {
        l.terminId = termin.id
        if (['zugewiesen', 'kontaktiert'].includes(l.status)) l.status = 'besichtigung'
        l.verlauf.push({ id: neueId('e'), zeit: jetzt(), typ: 'termin', text: `Termin geplant: ${t.titel}` })
      }
    }
  })
  return termin
}

/** PATCH /api/termine/:id */
export async function aktualisiereTermin(id: string, patch: Partial<Termin>) {
  await warte(200)
  mutate((db) => {
    const t = db.termine.find((x) => x.id === id)
    if (t) Object.assign(t, patch)
  })
}

/* ---------------- Fahrzeuge / Inserate ---------------- */

/** POST /api/fahrzeuge */
export async function erstelleFahrzeug(fz: Omit<Fahrzeug, 'id' | 'erstelltAm' | 'aufrufe' | 'merkungen' | 'anfragen'>) {
  await warte(700)
  const neu: Fahrzeug = { ...fz, id: neueId('fz'), erstelltAm: jetzt(), aufrufe: 0, merkungen: 0, anfragen: 0 }
  mutate((db) => {
    db.fahrzeuge.unshift(neu)
  })
  return neu
}

/** PATCH /api/fahrzeuge/:id */
export async function aktualisiereFahrzeug(id: string, patch: Partial<Fahrzeug>, durchNutzerId?: string) {
  await warte(250)
  mutate((db) => {
    const f = db.fahrzeuge.find((x) => x.id === id)
    if (f) Object.assign(f, patch)
  })
  if (durchNutzerId && patch.status) protokoll(durchNutzerId, `Inserat Status "${patch.status}"`, id)
}

/** POST /api/merkliste/:fahrzeugId (umschalten) */
export function toggleMerkliste(nutzerKey: string, fahrzeugId: string) {
  mutate((db) => {
    const liste = (db.merkliste[nutzerKey] ??= [])
    const i = liste.indexOf(fahrzeugId)
    const f = db.fahrzeuge.find((x) => x.id === fahrzeugId)
    if (i >= 0) {
      liste.splice(i, 1)
      if (f) f.merkungen = Math.max(0, f.merkungen - 1)
    } else {
      liste.push(fahrzeugId)
      if (f) f.merkungen++
    }
  })
}

/** POST /api/fahrzeuge/:id/aufruf */
export function zaehleAufruf(fahrzeugId: string) {
  mutate((db) => {
    const f = db.fahrzeuge.find((x) => x.id === fahrzeugId)
    if (f) f.aufrufe++
  })
}

/* ---------------- Nachrichten ---------------- */

/** POST /api/konversationen/:id/nachrichten */
export async function sendeNachricht(konvId: string, vonId: string, text: string) {
  mutate((db) => {
    const k = db.konversationen.find((x) => x.id === konvId)
    k?.nachrichten.push({ id: neueId('m'), vonId, text, zeit: jetzt(), gelesen: false })
  })
}

/** POST /api/konversationen  (z. B. "Anbieter kontaktieren" auf der Inseratsseite) */
export async function starteKonversation(betreff: string, teilnehmer: string[], ersteNachricht: string, bezug?: { fahrzeugId?: string; leadId?: string }) {
  await warte(400)
  const id = neueId('k')
  mutate((db) => {
    db.konversationen.unshift({ id, betreff, teilnehmer, ...bezug, nachrichten: [{ id: neueId('m'), vonId: teilnehmer[0]!, text: ersteNachricht, zeit: jetzt(), gelesen: false }] })
    if (bezug?.fahrzeugId) {
      const f = db.fahrzeuge.find((x) => x.id === bezug.fahrzeugId)
      if (f) f.anfragen++
    }
  })
  return id
}

/** PATCH /api/konversationen/:id/gelesen */
export function markiereGelesen(konvId: string, nutzerId: string) {
  mutate((db) => {
    db.konversationen.find((k) => k.id === konvId)?.nachrichten.forEach((n) => { if (n.vonId !== nutzerId) n.gelesen = true })
  })
}

/* ---------------- Händler, Nutzer, Pakete, Regeln (Admin) ---------------- */

/** POST /api/haendler  (Registrierung) */
export async function registriereHaendler(h: Omit<Haendler, 'id' | 'slug' | 'bewertung' | 'anzahlBewertungen' | 'verifiziert' | 'status' | 'seit' | 'eigenbetrieb'>) {
  await warte(800)
  const id = neueId('h')
  const slug = h.firma.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  mutate((db) => {
    db.haendler.push({ ...h, id, slug, bewertung: 0, anzahlBewertungen: 0, verifiziert: false, status: 'pruefung', seit: jetzt(), eigenbetrieb: false })
  })
  return id
}

/** PATCH /api/haendler/:id */
export async function aktualisiereHaendler(id: string, patch: Partial<Haendler>, durchNutzerId?: string) {
  await warte(250)
  mutate((db) => {
    const h = db.haendler.find((x) => x.id === id)
    if (h) Object.assign(h, patch)
  })
  if (durchNutzerId && patch.status) protokoll(durchNutzerId, `Händler Status "${patch.status}"`, id)
}

/** POST /api/nutzer  (Registrierung Privatkonto) */
export async function registriereNutzer(n: Omit<Nutzer, 'id' | 'erstelltAm' | 'letzterLogin' | 'status' | 'avatarFarbe'>) {
  await warte(700)
  const neu: Nutzer = { ...n, id: neueId('u'), erstelltAm: jetzt(), letzterLogin: jetzt(), status: 'unbestaetigt', avatarFarbe: '#2F6BFF' }
  mutate((db) => {
    db.nutzer.push(neu)
  })
  return neu
}

/** PATCH /api/nutzer/:id */
export async function aktualisiereNutzer(id: string, patch: Partial<Nutzer>, durchNutzerId?: string) {
  await warte(250)
  mutate((db) => {
    const n = db.nutzer.find((x) => x.id === id)
    if (n) Object.assign(n, patch)
  })
  if (durchNutzerId && patch.status) protokoll(durchNutzerId, `Nutzer Status "${patch.status}"`, id)
}

/** PUT /api/pakete/:id */
export async function speicherePaket(p: Paket, durchNutzerId: string) {
  await warte(300)
  mutate((db) => {
    const i = db.pakete.findIndex((x) => x.id === p.id)
    if (i >= 0) db.pakete[i] = p
    else db.pakete.push(p)
  })
  protokoll(durchNutzerId, 'Paket gespeichert', p.name)
}

/** PUT /api/verteilregeln/:id */
export async function speichereRegel(r: Verteilregel, durchNutzerId: string) {
  await warte(300)
  mutate((db) => {
    const i = db.verteilregeln.findIndex((x) => x.id === r.id)
    if (i >= 0) db.verteilregeln[i] = r
    else db.verteilregeln.push(r)
  })
  protokoll(durchNutzerId, 'Verteilregel gespeichert', r.name)
}

/** PATCH /api/provisionen/:id */
export async function setzeProvisionStatus(id: string, status: Provision['status'], durchNutzerId: string) {
  await warte(250)
  mutate((db) => {
    const p = db.provisionen.find((x) => x.id === id)
    if (!p) return
    p.status = status
    if (status === 'abgerechnet' && !p.rechnungsNr) p.rechnungsNr = `RE-2026-${String(Math.floor(Math.random() * 9000) + 1000)}`
  })
  protokoll(durchNutzerId, `Provision "${status}"`, id)
}

/** PATCH /api/einstellungen */
export async function speichereEinstellungen(patch: Partial<ReturnType<typeof getDb>['einstellungen']>, durchNutzerId: string) {
  await warte(300)
  mutate((db) => {
    Object.assign(db.einstellungen, patch)
  })
  protokoll(durchNutzerId, 'Einstellungen geändert', Object.keys(patch).join(', '))
}
