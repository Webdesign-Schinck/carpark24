/* =========================================================
   Vorschau-Leiste unten links: Rolle wechseln und Demo zurücksetzen.
   Gehört nur zur Vorschau, fliegt in der echten Plattform raus.
   ========================================================= */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Eye, RotateCcw, ChevronUp, Check } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useSession, ROLLEN_TEXT } from '@/store/session'
import { resetDb } from '@/api/db'
import { DEMO } from '@/data/seed'
import { STARTSEITE_JE_ROLLE } from './navigation'
import { useToast } from '@/store/toast'

const OPTIONEN = [
  { id: 'besucher', titel: 'Besucher', text: 'Website und Börse ohne Anmeldung' },
  { id: DEMO.privat, titel: 'Verkäufer privat', text: 'Thomas Berger, München' },
  { id: DEMO.haendler, titel: 'Händler: Eigenankauf', text: 'Daniel Roth, CarPark24 Ankaufzentrum' },
  { id: DEMO.haendlerPartner, titel: 'Händler: Partner', text: 'Stefan Huber, Autohaus Isartal' },
  { id: DEMO.admin, titel: 'Admin', text: 'Plattform-Verwaltung' },
] as const

export function DemoLeiste() {
  const s = useSession()
  const [offen, setOffen] = useState(false)
  const nav = useNavigate()
  const toast = useToast()
  const aktivId = s.rolle === 'besucher' ? 'besucher' : s.nutzerId

  return (
    <div className="fixed bottom-5 left-4 z-[76] sm:bottom-6 sm:left-6">
      <AnimatePresence>
        {offen && (
          <motion.div className="absolute bottom-16 left-0 w-[300px] overflow-hidden rounded-3xl bg-ink-900 p-2 text-white shadow-2xl ring-1 ring-white/10"
            initial={{ opacity: 0, y: 12, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.97 }} transition={{ type: 'spring', stiffness: 380, damping: 30 }}>
            <p className="px-3 pt-2 pb-1 text-[0.68rem] font-bold tracking-[0.18em] text-ink-400 uppercase">Vorschau ansehen als</p>
            {OPTIONEN.map((o) => (
              <button key={o.id} className={cn('flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-white/8', aktivId === o.id && 'bg-white/8')}
                onClick={() => {
                  setOffen(false)
                  if (o.id === 'besucher') { s.abmelden(); nav('/'); return }
                  s.anmelden(o.id)
                  const rolle = o.id === DEMO.admin ? 'admin' : o.id === DEMO.privat ? 'privat' : 'haendler'
                  nav(STARTSEITE_JE_ROLLE[rolle])
                }}>
                <span className="min-w-0 flex-1"><span className="block text-sm font-bold">{o.titel}</span><span className="block truncate text-xs text-ink-400">{o.text}</span></span>
                {aktivId === o.id && <Check className="size-4 text-brand-400" />}
              </button>
            ))}
            <button className="mt-1 flex w-full items-center gap-2 rounded-2xl border-t border-white/8 px-3 py-3 text-sm font-semibold text-ink-300 hover:text-white"
              onClick={() => { resetDb(); setOffen(false); toast('Demo-Daten zurückgesetzt', 'info') }}>
              <RotateCcw className="size-4" />Demo-Daten zurücksetzen
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <button onClick={() => setOffen((o) => !o)} className="flex h-12 items-center gap-2.5 rounded-full bg-ink-900/90 pr-4 pl-3 text-white shadow-xl ring-1 ring-white/15 backdrop-blur transition hover:bg-ink-800" data-cursor="Rolle">
        <span className="flex size-7 items-center justify-center rounded-full bg-brand-500"><Eye className="size-4" /></span>
        <span className="text-left leading-tight"><span className="block text-[0.62rem] font-bold tracking-[0.16em] text-ink-400 uppercase">Vorschau</span><span className="block text-sm font-bold">{ROLLEN_TEXT[s.rolle]}</span></span>
        <ChevronUp className={cn('size-4 transition', !offen && 'rotate-180')} />
      </button>
    </div>
  )
}
