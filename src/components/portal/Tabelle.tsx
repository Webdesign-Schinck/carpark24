/* Sortierbare Tabelle mit Suche, Filterchips und "Mehr anzeigen". Genutzt in allen Listen der Portale. */
import { useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowDown, ArrowUp, ChevronsUpDown, Search } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Button } from '@/components/ui'

export interface Spalte<T> {
  key: string
  kopf: string
  render: (z: T) => ReactNode
  sort?: (z: T) => string | number
  rechts?: boolean
  /** Auf kleinen Bildschirmen ausblenden */
  nurDesktop?: boolean
  breite?: string
}
export interface FilterChip<T> { label: string; test: (z: T) => boolean }

interface Props<T> {
  zeilen: T[]
  spalten: Spalte<T>[]
  zeilenId: (z: T) => string
  /** Text, in dem die Suche sucht. Ohne Angabe gibt es kein Suchfeld. */
  suchtext?: (z: T) => string
  chips?: FilterChip<T>[]
  /** Klick auf eine Zeile öffnet diese Adresse */
  zeilenLink?: (z: T) => string
  leer?: ReactNode
  seite?: number
  standardSort?: { key: string; absteigend?: boolean }
  /** Zusätzliche Elemente neben Suche und Chips */
  werkzeuge?: ReactNode
}

export function Tabelle<T>({ zeilen, spalten, zeilenId, suchtext, chips, zeilenLink, leer, seite = 15, standardSort, werkzeuge }: Props<T>) {
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [chip, setChip] = useState(0)
  const [sort, setSort] = useState(standardSort ?? null)
  const [sichtbar, setSichtbar] = useState(seite)

  const gefiltert = useMemo(() => {
    let l = zeilen
    if (chips && chip > 0) l = l.filter(chips[chip - 1]!.test)
    if (suchtext && q.trim()) {
      const s = q.trim().toLowerCase()
      l = l.filter((z) => suchtext(z).toLowerCase().includes(s))
    }
    if (sort) {
      const sp = spalten.find((x) => x.key === sort.key)
      if (sp?.sort) {
        const f = sp.sort
        l = [...l].sort((a, b) => {
          const x = f(a), y = f(b)
          const c = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'de')
          return sort.absteigend ? -c : c
        })
      }
    }
    return l
  }, [zeilen, chips, chip, suchtext, q, sort, spalten])

  const klickSort = (key: string) => setSort((s) => (s?.key === key ? (s.absteigend ? null : { key, absteigend: true }) : { key }))

  return (
    <div>
      {(suchtext || chips || werkzeuge) && (
        <div className="mb-4 flex flex-wrap items-center gap-3">
          {suchtext && (
            <div className="relative min-w-52 flex-1 sm:max-w-xs">
              <Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-400" />
              <input value={q} onChange={(e) => { setQ(e.target.value); setSichtbar(seite) }} placeholder="Suchen" aria-label="Tabelle durchsuchen" className="h-10 w-full rounded-full border border-ink-200 bg-white pr-4 pl-10 text-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15" />
            </div>
          )}
          {chips && (
            <div className="scrollbar-none flex gap-1.5 overflow-x-auto">
              {['Alle', ...chips.map((c) => c.label)].map((l, i) => (
                <button key={l} onClick={() => { setChip(i); setSichtbar(seite) }} className={cn('shrink-0 rounded-full px-3.5 py-2 text-sm font-bold transition', chip === i ? 'bg-ink-900 text-white' : 'bg-white text-ink-600 ring-1 ring-ink-200 hover:ring-ink-900')}>{l}</button>
              ))}
            </div>
          )}
          {werkzeuge && <div className="ml-auto flex items-center gap-2">{werkzeuge}</div>}
        </div>
      )}

      {gefiltert.length === 0 ? (
        leer
      ) : (
        <div className="card-light overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm md:min-w-[640px]">
              <thead>
                <tr className="border-b border-ink-100 bg-ink-50/70 text-xs font-bold tracking-wide text-ink-500 uppercase">
                  {spalten.map((sp) => (
                    <th key={sp.key} className={cn('px-4 py-3 whitespace-nowrap', sp.rechts && 'text-right', sp.nurDesktop && 'max-md:hidden')} style={{ width: sp.breite }}>
                      {sp.sort ? (
                        <button onClick={() => klickSort(sp.key)} className={cn('inline-flex items-center gap-1 uppercase hover:text-ink-900', sort?.key === sp.key && 'text-ink-900')}>
                          {sp.kopf}
                          {sort?.key === sp.key ? (sort.absteigend ? <ArrowDown className="size-3.5" /> : <ArrowUp className="size-3.5" />) : <ChevronsUpDown className="size-3.5 opacity-40" />}
                        </button>
                      ) : sp.kopf}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {gefiltert.slice(0, sichtbar).map((z) => (
                  <tr key={zeilenId(z)} onClick={zeilenLink ? () => nav(zeilenLink(z)) : undefined} className={cn('transition hover:bg-ink-50/70', zeilenLink && 'cursor-pointer')}>
                    {spalten.map((sp) => (
                      <td key={sp.key} className={cn('px-4 py-3 align-middle', sp.rechts && 'text-right', sp.nurDesktop && 'max-md:hidden')}>{sp.render(z)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-ink-100 px-4 py-3 text-xs text-ink-500">
            <span>{Math.min(sichtbar, gefiltert.length)} von {gefiltert.length} Einträgen</span>
            {sichtbar < gefiltert.length && <Button variante="outline" groesse="sm" onClick={() => setSichtbar((s) => s + seite)}>Mehr anzeigen</Button>}
          </div>
        </div>
      )}
    </div>
  )
}
