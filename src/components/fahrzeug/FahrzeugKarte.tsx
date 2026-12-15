/* Fahrzeugkarte für Börse, Startseite, Merkliste und Händlerprofile */
import { Link } from 'react-router-dom'
import { Heart, MapPin, Gauge, Fuel, CalendarDays, Zap, BadgeCheck } from 'lucide-react'
import { motion } from 'framer-motion'
import type { Fahrzeug } from '@/data/types'
import { cn } from '@/lib/cn'
import { euro, ez, zahl, ps } from '@/lib/format'
import { Badge, FahrzeugBild } from '@/components/ui'
import { useDb } from '@/api/db'
import { toggleMerkliste } from '@/api'
import { anbieter } from '@/api/selectors'
import { useSession } from '@/store/session'

export function MerkButton({ fahrzeugId, className }: { fahrzeugId: string; className?: string }) {
  const s = useSession()
  const gemerkt = useDb((db) => (db.merkliste[s.merkKey] ?? []).includes(fahrzeugId))
  return (
    <motion.button
      whileTap={{ scale: 0.8 }}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleMerkliste(s.merkKey, fahrzeugId) }}
      aria-label={gemerkt ? 'Von Merkliste entfernen' : 'Auf die Merkliste'}
      className={cn('flex size-10 items-center justify-center rounded-full bg-white/90 text-ink-900 shadow-md backdrop-blur transition hover:scale-110', className)}
    >
      <Heart className={cn('size-[18px] transition', gemerkt && 'fill-danger-500 text-danger-500')} />
    </motion.button>
  )
}

export function FahrzeugKarte({ f, className, dunkel, liste }: { f: Fahrzeug; className?: string; dunkel?: boolean; liste?: boolean }) {
  const a = useDb((db) => anbieter(db, f))
  return (
    <Link to={`/fahrzeug/${f.id}`} data-cursor="Ansehen"
      className={cn('group relative flex flex-col overflow-hidden rounded-xl2 transition duration-500 hover:-translate-y-1',
        dunkel ? 'bg-ink-850 ring-1 ring-white/8 hover:ring-white/20' : 'bg-white ring-1 ring-ink-100 hover:shadow-[0_24px_50px_-24px_rgb(12_14_18/0.35)]',
        f.promotion === 'highlight' && !dunkel && 'ring-2 ring-signal-500/70', liste && 'sm:flex-row', className)}>
      <div className={cn('relative aspect-[3/2] overflow-hidden', liste && 'sm:aspect-auto sm:min-h-[210px] sm:w-[300px] sm:shrink-0 lg:w-[360px]')}>
        <FahrzeugBild src={f.bilder[0]} alt={f.titel} label={`${f.marke} ${f.modell}`} className="size-full transition duration-700 ease-out group-hover:scale-[1.06]" />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <div className="flex flex-wrap gap-1.5">
            {f.promotion === 'top' && <Badge ton="signal">Top-Inserat</Badge>}
            {f.quelle === 'ankauf' && <Badge ton="brand">Aus CarPark24 Ankauf</Badge>}
            {f.kraftstoff === 'Elektro' && <Badge ton="success"><Zap className="size-3" />Elektro</Badge>}
          </div>
          <MerkButton fahrzeugId={f.id} />
        </div>
        {f.bilder.length > 1 && <span className="absolute right-3 bottom-3 rounded-full bg-ink-950/70 px-2 py-0.5 text-[0.7rem] font-bold text-white">{f.bilder.length} Fotos</span>}
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className={cn('text-xs font-bold tracking-wide uppercase', dunkel ? 'text-ink-400' : 'text-ink-500')}>{f.marke}</p>
        <h3 className={cn('h-card mt-0.5 line-clamp-1 text-lg', dunkel ? 'text-white' : 'text-ink-900')}>{f.modell} {f.variante}</h3>
        <div className={cn('mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[0.82rem]', dunkel ? 'text-ink-300' : 'text-ink-600')}>
          <span className="flex items-center gap-1.5"><CalendarDays className="size-3.5 opacity-60" />EZ {ez(f.erstzulassung)}</span>
          <span className="flex items-center gap-1.5"><Gauge className="size-3.5 opacity-60" />{zahl(f.kilometer)} km</span>
          <span className="flex items-center gap-1.5"><Fuel className="size-3.5 opacity-60" />{f.kraftstoff}</span>
          <span className="flex items-center gap-1.5"><Zap className="size-3.5 opacity-60" />{ps(f.leistungKw)} PS</span>
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <p className={cn('price text-[1.7rem] leading-none', dunkel ? 'text-white' : 'text-ink-900')}>{euro(f.preis)}</p>
            <p className={cn('mt-1 text-xs font-semibold', dunkel ? 'text-ink-400' : 'text-ink-500')}>{f.preisTyp === 'vb' ? 'Verhandlungsbasis' : 'Festpreis'}{f.mwstAusweisbar && ', MwSt. ausweisbar'}</p>
          </div>
          <div className={cn('text-right text-xs', dunkel ? 'text-ink-400' : 'text-ink-500')}>
            <p className="flex items-center justify-end gap-1 font-semibold"><MapPin className="size-3" />{f.ort}</p>
            <p className="mt-0.5 flex items-center justify-end gap-1">{a.haendler?.verifiziert && <BadgeCheck className="size-3 text-brand-500" />}{a.typ === 'Händler' ? a.name : 'Privatanbieter'}</p>
          </div>
        </div>
      </div>
    </Link>
  )
}
