/* Filter der Fahrzeugbörse (B1) und der Händlerprofile (B5).
   Der Filterzustand lebt im Query-String, damit Suchen teilbar sind. */
import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import type { Fahrzeug, Kategorie, Kraftstoff } from '@/data/types'
import { cn } from '@/lib/cn'
import { euro, ezJahr, zahl } from '@/lib/format'
import { entfernungKm, geoVonPlz } from '@/api'
import { Auswahl, Feld } from '@/components/ui'

export interface BoersenFilter {
  q: string
  kategorie: Kategorie | ''
  marke: string
  modell: string
  preisMin: number | null
  preisMax: number | null
  ezAb: number | null
  kmBis: number | null
  kraftstoff: Kraftstoff[]
  getriebe: '' | 'Automatik' | 'Schaltgetriebe'
  anbieter: '' | 'haendler' | 'privat'
  plz: string
  umkreis: number | null
  unfallfrei: boolean
  mwst: boolean
}
export type Sortierung = 'empfohlen' | 'preis-auf' | 'preis-ab' | 'km' | 'neu' | 'entfernung'

export const FILTER_LEER: BoersenFilter = {
  q: '', kategorie: '', marke: '', modell: '', preisMin: null, preisMax: null, ezAb: null, kmBis: null,
  kraftstoff: [], getriebe: '', anbieter: '', plz: '', umkreis: null, unfallfrei: false, mwst: false,
}

export const KATEGORIEN: { wert: Kategorie; label: string }[] = [
  { wert: 'pkw', label: 'Pkw' },
  { wert: 'transporter', label: 'Transporter' },
  { wert: 'wohnmobil', label: 'Wohnmobil' },
  { wert: 'motorrad', label: 'Motorrad' },
]
const KRAFTSTOFFE: Kraftstoff[] = ['Benzin', 'Diesel', 'Elektro', 'Hybrid (Benzin)', 'Plug-in-Hybrid', 'Autogas']
const KM_STUFEN = [10000, 25000, 50000, 75000, 100000, 150000, 200000]
const UMKREISE = [25, 50, 100, 200]

/* ---------- Query-String <-> Filter ---------- */
const num = (v: string | null) => (v && /^\d+$/.test(v) ? Number(v) : null)

export function filterAusParams(sp: URLSearchParams): BoersenFilter {
  const kat = sp.get('kat')
  const getr = sp.get('getr')
  const anb = sp.get('anb')
  return {
    q: sp.get('q') ?? '',
    kategorie: KATEGORIEN.some((k) => k.wert === kat) ? (kat as Kategorie) : '',
    marke: sp.get('marke') ?? '',
    modell: sp.get('modell') ?? '',
    preisMin: num(sp.get('pmin')),
    preisMax: num(sp.get('pmax')),
    ezAb: num(sp.get('ez')),
    kmBis: num(sp.get('km')),
    kraftstoff: (sp.get('kraft') ?? '').split(',').filter((k): k is Kraftstoff => KRAFTSTOFFE.includes(k as Kraftstoff)),
    getriebe: getr === 'Automatik' || getr === 'Schaltgetriebe' ? getr : '',
    anbieter: anb === 'haendler' || anb === 'privat' ? anb : '',
    plz: /^\d{5}$/.test(sp.get('plz') ?? '') ? sp.get('plz')! : '',
    umkreis: num(sp.get('umkreis')),
    unfallfrei: sp.get('unfall') === '1',
    mwst: sp.get('mwst') === '1',
  }
}

export function filterZuParams(f: BoersenFilter, rest?: URLSearchParams): URLSearchParams {
  const p = new URLSearchParams()
  rest?.forEach((v, k) => { if (['sort', 'ansicht'].includes(k)) p.set(k, v) })
  const setze = (k: string, v: string | number | null | boolean) => { if (v !== null && v !== '' && v !== false) p.set(k, v === true ? '1' : String(v)) }
  setze('q', f.q.trim())
  setze('kat', f.kategorie)
  setze('marke', f.marke)
  setze('modell', f.modell)
  setze('pmin', f.preisMin)
  setze('pmax', f.preisMax)
  setze('ez', f.ezAb)
  setze('km', f.kmBis)
  setze('kraft', f.kraftstoff.join(','))
  setze('getr', f.getriebe)
  setze('anb', f.anbieter)
  setze('plz', f.plz)
  setze('umkreis', f.umkreis && f.plz ? f.umkreis : null)
  setze('unfall', f.unfallfrei)
  setze('mwst', f.mwst)
  return p
}

/* ---------- Anwenden und Sortieren ---------- */
export function wendeFilterAn(liste: Fahrzeug[], f: BoersenFilter): Fahrzeug[] {
  const suche = f.q.trim().toLowerCase()
  const mitte = f.plz && f.umkreis ? geoVonPlz(f.plz) : null
  return liste.filter((x) => {
    if (suche && !`${x.marke} ${x.modell} ${x.variante} ${x.titel} ${x.ort} ${x.kraftstoff} ${x.karosserie}`.toLowerCase().includes(suche)) return false
    if (f.kategorie && x.kategorie !== f.kategorie) return false
    if (f.marke && x.marke !== f.marke) return false
    if (f.modell && x.modell !== f.modell) return false
    if (f.preisMin !== null && x.preis < f.preisMin) return false
    if (f.preisMax !== null && x.preis > f.preisMax) return false
    if (f.ezAb !== null && ezJahr(x.erstzulassung) < f.ezAb) return false
    if (f.kmBis !== null && x.kilometer > f.kmBis) return false
    if (f.kraftstoff.length && !f.kraftstoff.includes(x.kraftstoff)) return false
    if (f.getriebe && x.getriebe !== f.getriebe) return false
    if (f.anbieter && x.anbieterTyp !== f.anbieter) return false
    if (f.unfallfrei && !x.unfallfrei) return false
    if (f.mwst && !x.mwstAusweisbar) return false
    if (mitte && entfernungKm(mitte, geoVonPlz(x.plz)) > f.umkreis!) return false
    return true
  })
}

export function sortiere(liste: Fahrzeug[], sort: Sortierung, plz: string): Fahrzeug[] {
  const l = [...liste]
  const mitte = geoVonPlz(plz || '80331')
  switch (sort) {
    case 'preis-auf': return l.sort((a, b) => a.preis - b.preis)
    case 'preis-ab': return l.sort((a, b) => b.preis - a.preis)
    case 'km': return l.sort((a, b) => a.kilometer - b.kilometer)
    case 'neu': return l.sort((a, b) => b.erstelltAm.localeCompare(a.erstelltAm))
    case 'entfernung': return l.sort((a, b) => entfernungKm(mitte, geoVonPlz(a.plz)) - entfernungKm(mitte, geoVonPlz(b.plz)))
    default: return l // "empfohlen": Reihenfolge aus aktiveFahrzeuge (Top, Highlight, neueste)
  }
}

/** Aktive Filter als entfernbare Chips */
export function aktiveChips(f: BoersenFilter): { id: string; label: string; entfernen: Partial<BoersenFilter> }[] {
  const c: { id: string; label: string; entfernen: Partial<BoersenFilter> }[] = []
  if (f.q.trim()) c.push({ id: 'q', label: `"${f.q.trim()}"`, entfernen: { q: '' } })
  if (f.kategorie) c.push({ id: 'kat', label: KATEGORIEN.find((k) => k.wert === f.kategorie)!.label, entfernen: { kategorie: '' } })
  if (f.marke) c.push({ id: 'marke', label: f.marke, entfernen: { marke: '', modell: '' } })
  if (f.modell) c.push({ id: 'modell', label: f.modell, entfernen: { modell: '' } })
  if (f.preisMin !== null) c.push({ id: 'pmin', label: `ab ${euro(f.preisMin)}`, entfernen: { preisMin: null } })
  if (f.preisMax !== null) c.push({ id: 'pmax', label: `bis ${euro(f.preisMax)}`, entfernen: { preisMax: null } })
  if (f.ezAb !== null) c.push({ id: 'ez', label: `EZ ab ${f.ezAb}`, entfernen: { ezAb: null } })
  if (f.kmBis !== null) c.push({ id: 'km', label: `bis ${zahl(f.kmBis)} km`, entfernen: { kmBis: null } })
  f.kraftstoff.forEach((k) => c.push({ id: `k-${k}`, label: k, entfernen: { kraftstoff: f.kraftstoff.filter((x) => x !== k) } }))
  if (f.getriebe) c.push({ id: 'getr', label: f.getriebe, entfernen: { getriebe: '' } })
  if (f.anbieter) c.push({ id: 'anb', label: f.anbieter === 'haendler' ? 'Händler' : 'Privat', entfernen: { anbieter: '' } })
  if (f.plz && f.umkreis) c.push({ id: 'umkreis', label: `${f.umkreis} km um ${f.plz}`, entfernen: { plz: '', umkreis: null } })
  if (f.unfallfrei) c.push({ id: 'unfall', label: 'Unfallfrei', entfernen: { unfallfrei: false } })
  if (f.mwst) c.push({ id: 'mwst', label: 'MwSt. ausweisbar', entfernen: { mwst: false } })
  return c
}

/* ---------- Oberfläche ---------- */
function Gruppe({ titel, children }: { titel: string; children: ReactNode }) {
  return (
    <div className="border-b border-ink-100 py-5 first:pt-0 last:border-0">
      <h4 className="mb-3 text-[0.72rem] font-extrabold tracking-[0.16em] text-ink-500 uppercase">{titel}</h4>
      {children}
    </div>
  )
}

function Chip({ aktiv, onClick, children }: { aktiv: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={cn('inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-semibold transition', aktiv ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-200 bg-white text-ink-700 hover:border-ink-900')}>
      {aktiv && <Check className="size-3.5" />}{children}
    </button>
  )
}

function Schalter({ label, an, onChange }: { label: string; an: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={an} onClick={() => onChange(!an)} className="flex w-full items-center justify-between gap-3 py-1.5 text-left text-sm font-semibold text-ink-800">
      {label}
      <span className={cn('relative h-6 w-11 shrink-0 rounded-full transition', an ? 'bg-brand-500' : 'bg-ink-200')}>
        <span className={cn('absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform', an && 'translate-x-5')} />
      </span>
    </button>
  )
}

interface Props {
  filter: BoersenFilter
  onChange: (patch: Partial<BoersenFilter>) => void
  /** Alle Fahrzeuge vor dem Filtern: liefert Marken, Modelle und die obere Preisgrenze */
  fahrzeuge: Fahrzeug[]
  /** Händlerprofil: Anbieter-, Umkreis- und Kategoriefilter ausblenden */
  kompakt?: boolean
}

export function FilterLeiste({ filter: f, onChange, fahrzeuge, kompakt }: Props) {
  const marken = [...new Set(fahrzeuge.map((x) => x.marke))].sort((a, b) => a.localeCompare(b, 'de'))
  const modelle = [...new Set(fahrzeuge.filter((x) => !f.marke || x.marke === f.marke).map((x) => x.modell))].sort((a, b) => a.localeCompare(b, 'de'))
  const preisGrenze = Math.max(10000, Math.ceil(Math.max(0, ...fahrzeuge.map((x) => x.preis)) / 5000) * 5000)
  const von = f.preisMin ?? 0
  const bis = f.preisMax ?? preisGrenze
  const jahre = Array.from({ length: 12 }, (_, i) => new Date().getFullYear() - i)

  return (
    <div>
      {!kompakt && (
        <Gruppe titel="Kategorie">
          <div className="flex flex-wrap gap-2">
            {KATEGORIEN.map((k) => <Chip key={k.wert} aktiv={f.kategorie === k.wert} onClick={() => onChange({ kategorie: f.kategorie === k.wert ? '' : k.wert })}>{k.label}</Chip>)}
          </div>
        </Gruppe>
      )}

      <Gruppe titel="Marke und Modell">
        <div className="grid gap-3">
          <Auswahl value={f.marke} onChange={(e) => onChange({ marke: e.target.value, modell: '' })} aria-label="Marke">
            <option value="">Alle Marken</option>
            {marken.map((m) => <option key={m}>{m}</option>)}
          </Auswahl>
          <Auswahl value={f.modell} onChange={(e) => onChange({ modell: e.target.value })} aria-label="Modell">
            <option value="">Alle Modelle</option>
            {modelle.map((m) => <option key={m}>{m}</option>)}
          </Auswahl>
        </div>
      </Gruppe>

      <Gruppe titel="Preis">
        <div className="flex items-end justify-between gap-3">
          <span className="price text-lg">{euro(von)}</span>
          <span className="pb-1 text-ink-400">bis</span>
          <span className="price text-lg">{f.preisMax === null ? `${euro(preisGrenze)}+` : euro(bis)}</span>
        </div>
        <div className="relative mt-3 h-6">
          <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-ink-200" />
          <div className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-brand-500" style={{ left: `${(von / preisGrenze) * 100}%`, right: `${100 - (bis / preisGrenze) * 100}%` }} />
          <input type="range" className="dual-range" min={0} max={preisGrenze} step={500} value={von} aria-label="Preis von"
            onChange={(e) => { const v = Math.min(Number(e.target.value), bis - 500); onChange({ preisMin: v <= 0 ? null : v }) }} />
          <input type="range" className="dual-range" min={0} max={preisGrenze} step={500} value={bis} aria-label="Preis bis"
            onChange={(e) => { const v = Math.max(Number(e.target.value), von + 500); onChange({ preisMax: v >= preisGrenze ? null : v }) }} />
        </div>
      </Gruppe>

      <Gruppe titel="Erstzulassung und Kilometer">
        <div className="grid grid-cols-2 gap-3">
          <Auswahl value={f.ezAb ?? ''} onChange={(e) => onChange({ ezAb: e.target.value ? Number(e.target.value) : null })} aria-label="Erstzulassung ab">
            <option value="">EZ ab</option>
            {jahre.map((j) => <option key={j} value={j}>ab {j}</option>)}
          </Auswahl>
          <Auswahl value={f.kmBis ?? ''} onChange={(e) => onChange({ kmBis: e.target.value ? Number(e.target.value) : null })} aria-label="Kilometer bis">
            <option value="">km bis</option>
            {KM_STUFEN.map((k) => <option key={k} value={k}>bis {zahl(k)}</option>)}
          </Auswahl>
        </div>
      </Gruppe>

      <Gruppe titel="Kraftstoff">
        <div className="flex flex-wrap gap-2">
          {KRAFTSTOFFE.map((k) => (
            <Chip key={k} aktiv={f.kraftstoff.includes(k)} onClick={() => onChange({ kraftstoff: f.kraftstoff.includes(k) ? f.kraftstoff.filter((x) => x !== k) : [...f.kraftstoff, k] })}>{k}</Chip>
          ))}
        </div>
      </Gruppe>

      <Gruppe titel="Getriebe">
        <div className="flex flex-wrap gap-2">
          {(['Automatik', 'Schaltgetriebe'] as const).map((g) => <Chip key={g} aktiv={f.getriebe === g} onClick={() => onChange({ getriebe: f.getriebe === g ? '' : g })}>{g}</Chip>)}
        </div>
      </Gruppe>

      {!kompakt && (
        <>
          <Gruppe titel="Anbieter">
            <div className="flex flex-wrap gap-2">
              {([['haendler', 'Händler'], ['privat', 'Privat']] as const).map(([w, l]) => <Chip key={w} aktiv={f.anbieter === w} onClick={() => onChange({ anbieter: f.anbieter === w ? '' : w })}>{l}</Chip>)}
            </div>
          </Gruppe>

          <Gruppe titel="Umkreis">
            <div className="grid grid-cols-2 gap-3">
              <Feld value={f.plz} inputMode="numeric" maxLength={5} placeholder="Postleitzahl" aria-label="Postleitzahl" onChange={(e) => onChange({ plz: e.target.value.replace(/\D/g, '').slice(0, 5) })} />
              <Auswahl value={f.umkreis ?? ''} onChange={(e) => onChange({ umkreis: e.target.value ? Number(e.target.value) : null })} aria-label="Umkreis" disabled={f.plz.length !== 5}>
                <option value="">Umkreis</option>
                {UMKREISE.map((u) => <option key={u} value={u}>{u} km</option>)}
              </Auswahl>
            </div>
            {f.plz.length > 0 && f.plz.length < 5 && <p className="mt-2 text-xs text-ink-500">Bitte eine vollständige Postleitzahl eingeben.</p>}
          </Gruppe>
        </>
      )}

      <Gruppe titel="Weitere Filter">
        <Schalter label="Nur unfallfrei" an={f.unfallfrei} onChange={(v) => onChange({ unfallfrei: v })} />
        <Schalter label="MwSt. ausweisbar" an={f.mwst} onChange={(v) => onChange({ mwst: v })} />
      </Gruppe>
    </div>
  )
}
