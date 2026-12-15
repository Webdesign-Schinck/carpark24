/* Markenlogos in Originalfarben und Markenauswahl als Logo-Kacheln (Konfigurator, Funnel, Börse). */
import { useMemo, useState, type ReactNode } from 'react'
import { Check, Search } from 'lucide-react'
import { cn } from '@/lib/cn'
import { MARKEN } from '@/lib/bewertung'
import { BELIEBTE_MARKEN, kurzName, logoVon } from '@/lib/marken'

/** Logo auf heller Plakette, damit Originalfarben auf dunklem und hellem Grund gleich gut wirken */
export function MarkenLogo({ marke, className, plakette = true, dekorativ }: { marke: string; className?: string; plakette?: boolean; dekorativ?: boolean }) {
  const src = logoVon(marke)
  return (
    <span className={cn('flex shrink-0 items-center justify-center overflow-hidden', plakette && 'rounded-2xl bg-white p-1.5 shadow-[0_2px_10px_-4px_rgb(0_0_0/0.25)]', className)}>
      {src ? <img src={src} alt={dekorativ ? '' : marke} className="max-h-full max-w-full object-contain" loading="lazy" draggable={false} />
        : <span className="text-xs font-extrabold text-ink-700">{marke.slice(0, 2).toUpperCase()}</span>}
    </span>
  )
}

/** Raster aus Logo-Kacheln */
export function MarkenKacheln({ wert, onChange, marken = BELIEBTE_MARKEN, dunkel, klein, extra }: { wert: string; onChange: (m: string) => void; marken?: string[]; dunkel?: boolean; klein?: boolean; extra?: ReactNode }) {
  return (
    <div className={cn('grid gap-2', klein ? 'grid-cols-4 sm:grid-cols-8' : 'grid-cols-4 sm:grid-cols-8')}>
      {marken.map((m) => {
        const an = wert === m
        return (
          <button key={m} type="button" onClick={() => onChange(m)} aria-pressed={an} title={m}
            className={cn('group relative flex flex-col items-center gap-1.5 rounded-2xl border px-1 transition duration-300',
              klein ? 'py-2' : 'py-3',
              dunkel ? (an ? 'border-brand-400 bg-brand-500/20' : 'border-white/10 bg-white/[0.04] hover:-translate-y-0.5 hover:border-white/35')
                : (an ? 'border-brand-500 bg-brand-50' : 'border-ink-100 bg-white hover:-translate-y-0.5 hover:border-ink-300'))}>
            <MarkenLogo dekorativ marke={m} className={cn('transition duration-300 group-hover:scale-105', klein ? 'size-9 rounded-xl p-1' : 'size-11 sm:size-12')} />
            <span className={cn('max-w-full truncate px-1 font-bold', klein ? 'text-[0.66rem]' : 'text-[0.72rem]', dunkel ? (an ? 'text-white' : 'text-white/70') : 'text-ink-700')}>{kurzName(m)}</span>
            {an && <span className="absolute top-1 right-1 flex size-4.5 items-center justify-center rounded-full bg-brand-500 text-white"><Check className="size-3" strokeWidth={3} /></span>}
          </button>
        )
      })}
      {extra}
    </div>
  )
}

/** Vollständige Markenwahl: Suche, beliebte Marken als Kacheln, übrige als Liste */
export function MarkenWahl({ wert, onChange, dunkel }: { wert: string; onChange: (m: string) => void; dunkel?: boolean }) {
  const [q, setQ] = useState('')
  const treffer = useMemo(() => (q.trim() ? MARKEN.filter((m) => m.toLowerCase().includes(q.trim().toLowerCase()) || kurzName(m).toLowerCase().includes(q.trim().toLowerCase())) : []), [q])
  const weitere = MARKEN.filter((m) => !BELIEBTE_MARKEN.includes(m))
  return (
    <div>
      <label className={cn('flex items-center gap-3 rounded-2xl border px-4 py-3 transition focus-within:border-brand-500', dunkel ? 'border-white/12 bg-white/[0.04]' : 'border-ink-200 bg-white')}>
        <Search className={cn('size-5', dunkel ? 'text-white/45' : 'text-ink-400')} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Marke suchen, z. B. BMW" className={cn('w-full bg-transparent text-base outline-none', dunkel ? 'placeholder:text-white/40' : 'placeholder:text-ink-400')} />
      </label>
      {q.trim() ? (
        <div className="mt-4">
          {treffer.length ? <MarkenKacheln wert={wert} onChange={(m) => { onChange(m); setQ('') }} marken={treffer} dunkel={dunkel} /> : <p className={cn('text-sm', dunkel ? 'text-white/55' : 'text-ink-500')}>Keine Marke gefunden. Wähle unten "Andere Marke" oder schreib uns.</p>}
        </div>
      ) : (
        <>
          <p className={cn('mt-5 mb-3 text-xs font-bold tracking-wider uppercase', dunkel ? 'text-white/45' : 'text-ink-400')}>Beliebte Marken</p>
          <MarkenKacheln wert={wert} onChange={onChange} dunkel={dunkel} />
          <div className="mt-3 flex flex-wrap gap-2">
            {weitere.map((m) => (
              <button key={m} type="button" onClick={() => onChange(m)} className={cn('inline-flex items-center gap-2 rounded-full border py-1 pr-3.5 pl-1 text-sm font-semibold transition',
                wert === m ? 'border-brand-500 bg-brand-500/20' : dunkel ? 'border-white/10 text-white/75 hover:border-white/35' : 'border-ink-200 text-ink-700 hover:border-ink-400')}>
                <MarkenLogo dekorativ marke={m} className="size-7 rounded-full p-1" />{m}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
