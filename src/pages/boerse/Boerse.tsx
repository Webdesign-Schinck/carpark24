/* B1: Fahrzeugbörse. Spezifikation: planung/BAUPLAN.md, Abschnitt B1. */
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, SlidersHorizontal, LayoutGrid, Rows3, X, BellRing, SearchX } from 'lucide-react'
import { cn } from '@/lib/cn'
import { MarkenLogo } from '@/components/fahrzeug/Marken'
import { useDb } from '@/api/db'
import { aktiveFahrzeuge } from '@/api/selectors'
import { FahrzeugKarte } from '@/components/fahrzeug/FahrzeugKarte'
import {
  FilterLeiste, aktiveChips, filterAusParams, filterZuParams, sortiere, wendeFilterAn,
  type BoersenFilter, type Sortierung,
} from '@/components/fahrzeug/FilterLeiste'
import { Auswahl, Button, Leer, Modal } from '@/components/ui'
import { CountUp, Reveal, WordReveal } from '@/components/motion'
import { useToast } from '@/store/toast'

const SORTIERUNGEN: { wert: Sortierung; label: string }[] = [
  { wert: 'empfohlen', label: 'Empfohlen' },
  { wert: 'preis-auf', label: 'Preis aufsteigend' },
  { wert: 'preis-ab', label: 'Preis absteigend' },
  { wert: 'km', label: 'Kilometer aufsteigend' },
  { wert: 'neu', label: 'Neueste zuerst' },
  { wert: 'entfernung', label: 'Entfernung' },
]
const SEITE = 12

export default function Boerse() {
  const [sp, setSp] = useSearchParams()
  const toast = useToast()
  const alle = useDb(aktiveFahrzeuge)
  const [filterOffen, setFilterOffen] = useState(false)
  const [sichtbar, setSichtbar] = useState(SEITE)

  const filter = useMemo(() => filterAusParams(sp), [sp])
  const sort = (SORTIERUNGEN.find((s) => s.wert === sp.get('sort'))?.wert ?? 'empfohlen') as Sortierung
  const ansicht = sp.get('ansicht') === 'liste' ? 'liste' : 'raster'

  const treffer = useMemo(() => sortiere(wendeFilterAn(alle, filter), sort, filter.plz), [alle, filter, sort])
  const chips = aktiveChips(filter)
  const markenAnzahl = useMemo(() => {
    const z = new Map<string, number>()
    alle.forEach((f) => z.set(f.marke, (z.get(f.marke) ?? 0) + 1))
    return [...z.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'de'))
  }, [alle])

  /* Bei jeder Filteränderung wieder oben anfangen */
  useEffect(() => setSichtbar(SEITE), [sp])

  const aendere = (patch: Partial<BoersenFilter>) => setSp(filterZuParams({ ...filter, ...patch }, sp), { replace: true })
  const setzeParam = (k: string, v: string | null) => {
    const n = new URLSearchParams(sp)
    if (v) n.set(k, v); else n.delete(k)
    setSp(n, { replace: true })
  }
  const zuruecksetzen = () => setSp(new URLSearchParams(), { replace: true })

  const filterBlock = (
    <FilterLeiste filter={filter} onChange={aendere} fahrzeuge={alle} />
  )

  return (
    <div className="bg-ink-50 pb-24 text-ink-900">
      {/* Kopf mit Suche */}
      <section className="relative overflow-hidden pt-24 pb-6 sm:pt-28">
        <div className="absolute -top-32 left-1/2 size-[560px] -translate-x-1/2 rounded-full bg-brand-100/80 blur-[120px]" />
        <div className="container-x relative">
          <span className="eyebrow text-brand-600"><span className="h-px w-6 bg-current" />Fahrzeugbörse</span>
          <WordReveal as="h1" text="Finde dein nächstes Auto." className="h-display mt-2 text-[1.9rem] sm:text-[2.5rem]" />
          <Reveal delay={0.25}>
            <form onSubmit={(e) => e.preventDefault()} className="mt-5 flex max-w-3xl items-center gap-2 rounded-full bg-white p-2 pl-6 shadow-[0_20px_50px_-20px_rgb(12_14_18/0.25)] ring-1 ring-ink-100 focus-within:ring-2 focus-within:ring-brand-500">
              <Search className="size-5 shrink-0 text-ink-400" />
              <input value={filter.q} onChange={(e) => aendere({ q: e.target.value })} placeholder="Marke, Modell oder Ort suchen" aria-label="Suche" className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink-400" />
              {filter.q && <button type="button" aria-label="Suche leeren" onClick={() => aendere({ q: '' })} className="flex size-9 items-center justify-center rounded-full text-ink-400 hover:bg-ink-100"><X className="size-4" /></button>}
              <span className="hidden sm:block"><Button type="submit" magnetisch groesse="lg">Suchen</Button></span>
            </form>
          </Reveal>
          {/* Marken-Schnellwahl mit Original-Logos */}
          <Reveal delay={0.35}>
            <div className="scrollbar-none -mx-5 mt-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
              {markenAnzahl.map(([m, n]) => {
                const an = filter.marke === m
                return (
                  <button key={m} type="button" onClick={() => aendere({ marke: an ? '' : m, modell: '' })} aria-pressed={an}
                    className={cn('flex shrink-0 items-center gap-2 rounded-full border py-1 pr-3.5 pl-1 text-sm font-bold transition', an ? 'border-brand-500 bg-brand-500 text-white' : 'border-ink-100 bg-white text-ink-800 hover:border-ink-300')}>
                    <MarkenLogo dekorativ marke={m} className="size-8 rounded-full p-1 shadow-none" />{m}<span className={cn('text-xs font-semibold', an ? 'text-white/75' : 'text-ink-400')}>{n}</span>
                  </button>
                )
              })}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="container-x">
        <div className="grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">
          {/* Filter Desktop */}
          <aside className="hidden self-start lg:sticky lg:top-24 lg:block">
            <div className="card-light max-h-[calc(100vh-7rem)] overflow-y-auto p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="h-card text-xl">Filter</h2>
                {chips.length > 0 && <button onClick={zuruecksetzen} className="text-sm font-bold text-brand-600 hover:underline">Zurücksetzen</button>}
              </div>
              {filterBlock}
            </div>
          </aside>

          {/* Ergebnisse */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-lg font-bold">
                <CountUp wert={treffer.length} dauer={0.7} className="price text-3xl" /> <span className="text-ink-500">{treffer.length === 1 ? 'Fahrzeug' : 'Fahrzeuge'}</span>
              </p>
              <div className="flex items-center gap-2">
                <Button variante="outline" groesse="sm" icon={<SlidersHorizontal className="size-4" />} onClick={() => setFilterOffen(true)} className="lg:hidden">
                  Filter{chips.length > 0 && ` (${chips.length})`}
                </Button>
                <div className="w-52 max-sm:hidden">
                  <Auswahl value={sort} aria-label="Sortierung" onChange={(e) => setzeParam('sort', e.target.value === 'empfohlen' ? null : e.target.value)} className="!py-2.5">
                    {SORTIERUNGEN.map((s) => <option key={s.wert} value={s.wert}>{s.label}</option>)}
                  </Auswahl>
                </div>
                <div className="flex rounded-full bg-white p-1 ring-1 ring-ink-100">
                  {([['raster', LayoutGrid, 'Rasteransicht'], ['liste', Rows3, 'Listenansicht']] as const).map(([w, Icon, l]) => (
                    <button key={w} aria-label={l} aria-pressed={ansicht === w} onClick={() => setzeParam('ansicht', w === 'raster' ? null : w)} className={cn('flex size-9 items-center justify-center rounded-full transition', ansicht === w ? 'bg-ink-900 text-white' : 'text-ink-500 hover:text-ink-900')}>
                      <Icon className="size-4" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Sortierung mobil */}
            <div className="mt-3 sm:hidden">
              <Auswahl value={sort} aria-label="Sortierung" onChange={(e) => setzeParam('sort', e.target.value === 'empfohlen' ? null : e.target.value)}>
                {SORTIERUNGEN.map((s) => <option key={s.wert} value={s.wert}>{s.label}</option>)}
              </Auswahl>
            </div>

            {/* Aktive Filter */}
            {chips.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <AnimatePresence>
                  {chips.map((c) => (
                    <motion.button key={c.id} layout initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }} onClick={() => aendere(c.entfernen)}
                      className="group inline-flex items-center gap-1.5 rounded-full bg-brand-50 py-1.5 pr-2 pl-3.5 text-sm font-bold text-brand-700 transition hover:bg-brand-100">
                      {c.label}<X className="size-4 rounded-full transition group-hover:bg-brand-600 group-hover:text-white" />
                    </motion.button>
                  ))}
                </AnimatePresence>
                <button onClick={zuruecksetzen} className="px-2 text-sm font-bold text-ink-500 hover:text-ink-900">Alle entfernen</button>
                <Button variante="ghost" groesse="sm" icon={<BellRing className="size-4" />} className="ml-auto text-ink-700" onClick={() => toast('Suche gespeichert. Wir benachrichtigen dich bei neuen Treffern.')}>Suche speichern</Button>
              </div>
            )}

            {/* Liste */}
            {treffer.length === 0 ? (
              <div className="mt-6">
                <Leer icon={<SearchX className="size-6" />} titel="Keine passenden Fahrzeuge" text="Mit diesen Filtern gibt es gerade keinen Treffer. Lockere einzelne Filter oder setze alles zurück." aktion={<Button onClick={zuruecksetzen} variante="dark">Filter zurücksetzen</Button>} />
              </div>
            ) : (
              <>
                <div className={cn('mt-6 grid gap-5', ansicht === 'raster' ? 'sm:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1')}>
                  {treffer.slice(0, sichtbar).map((f, i) => (
                    <Reveal key={f.id} delay={(i % 3) * 0.06} y={20}><FahrzeugKarte f={f} liste={ansicht === 'liste'} className="h-full" /></Reveal>
                  ))}
                </div>
                {sichtbar < treffer.length && (
                  <div className="mt-10 text-center">
                    <Button variante="dark" groesse="lg" magnetisch onClick={() => setSichtbar((s) => s + SEITE)}>Mehr Fahrzeuge anzeigen ({treffer.length - sichtbar})</Button>
                  </div>
                )}
              </>
            )}

            {/* Verkaufsteaser */}
            <Reveal className="mt-14">
              <div className="flex flex-col items-start justify-between gap-5 rounded-xl3 bg-ink-900 p-7 text-white sm:flex-row sm:items-center sm:p-9">
                <div>
                  <h2 className="h-card text-2xl sm:text-3xl">Dein Auto steht nicht dabei?</h2>
                  <p className="mt-1 text-white/65">Verkaufe deins in fünf Minuten, ohne Gebühren.</p>
                </div>
                <Button to="/verkaufen" magnetisch groesse="lg">Auto verkaufen</Button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Filter mobil als Bottom-Sheet */}
      <Modal offen={filterOffen} onClose={() => setFilterOffen(false)} titel="Filter" breite="max-w-md"
        fuss={<><Button variante="ghost" onClick={zuruecksetzen}>Zurücksetzen</Button><Button onClick={() => setFilterOffen(false)}>{treffer.length} Treffer anzeigen</Button></>}>
        {filterBlock}
      </Modal>
    </div>
  )
}
