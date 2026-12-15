/* =========================================================
   App-Rahmen für Verkäuferkonto, Händlerportal und Admin (hell).
   Seitenleiste je Rolle aus navigation.ts, Kopfzeile mit Suche und Glocke.
   Seiten darin nutzen <PortalSeite titel=... aktionen=...>.
   ========================================================= */
import { useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, Search, Menu, X, ExternalLink, LogOut } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Avatar, Button, HaendlerBadge, Logo } from '@/components/ui'
import { PORTAL_NAV, STARTSEITE_JE_ROLLE } from './navigation'
import { useSession, ROLLEN_TEXT } from '@/store/session'
import { useDb } from '@/api/db'
import { ungeleseneNachrichten } from '@/api/selectors'
import type { Rolle } from '@/data/types'

function useZaehler(art?: string) {
  const s = useSession()
  return useDb((db) => {
    if (!art) return 0
    if (art === 'nachrichten') return s.nutzerId ? ungeleseneNachrichten(db, s.nutzerId) : 0
    if (art === 'leads') return db.leads.filter((l) => l.haendlerId === s.haendler?.id && l.status === 'zugewiesen').length
    if (art === 'pool') return db.leads.filter((l) => l.status === 'neu').length
    if (art === 'moderation') return db.fahrzeuge.filter((f) => f.status === 'pruefung').length
    return 0
  })
}

function NavEintrag({ to, label, icon: Icon, ende, zaehler, onClick }: { to: string; label: string; icon: typeof Bell; ende?: boolean; zaehler?: string; onClick?: () => void }) {
  const n = useZaehler(zaehler)
  return (
    <NavLink to={to} end={ende} onClick={onClick}
      className={({ isActive }) => cn('group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.92rem] font-semibold transition', isActive ? 'text-white' : 'text-ink-300 hover:bg-white/5 hover:text-white')}>
      {({ isActive }) => (
        <>
          {isActive && <motion.span layoutId="portal-nav" className="absolute inset-0 rounded-xl bg-brand-500" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
          <Icon className="relative size-[18px]" />
          <span className="relative">{label}</span>
          {n > 0 && <span className={cn('relative ml-auto rounded-full px-2 py-0.5 text-[0.7rem] font-bold', isActive ? 'bg-white text-brand-600' : 'bg-brand-500 text-white')}>{n}</span>}
        </>
      )}
    </NavLink>
  )
}

function Seitenleiste({ rolle, onNav }: { rolle: Exclude<Rolle, 'besucher'>; onNav?: () => void }) {
  const cfg = PORTAL_NAV[rolle]
  const s = useSession()
  return (
    <div className="flex h-full flex-col bg-ink-950 p-4 text-white">
      <Link to="/" className="mb-6 px-2 pt-1"><Logo /></Link>
      {s.haendler && (
        <div className="mb-5 flex items-center gap-3 rounded-2xl bg-white/5 p-3">
          <HaendlerBadge kuerzel={s.haendler.kuerzel} farbe={s.haendler.farbe} groesse={38} />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{s.haendler.firma}</p>
            <p className="text-xs text-ink-400">{s.haendler.eigenbetrieb ? 'Eigener Ankauf' : 'Partnerhändler'}</p>
          </div>
        </div>
      )}
      <nav className="flex-1 space-y-5 overflow-y-auto">
        {cfg.gruppen.map((g, i) => (
          <div key={i}>
            {g.titel && <p className="mb-1.5 px-3 text-[0.68rem] font-bold tracking-[0.18em] text-ink-500 uppercase">{g.titel}</p>}
            <div className="space-y-0.5">{g.links.map((l) => <NavEintrag key={l.to} {...l} onClick={onNav} />)}</div>
          </div>
        ))}
      </nav>
      <div className="mt-4 space-y-1 border-t border-white/8 pt-4">
        <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-ink-300 hover:text-white"><ExternalLink className="size-4" />Zur Website</Link>
      </div>
    </div>
  )
}

export function PortalLayout({ rolle }: { rolle: Exclude<Rolle, 'besucher'> }) {
  const s = useSession()
  const [mobil, setMobil] = useState(false)
  const nav = useNavigate()
  const { pathname } = useLocation()

  if (s.rolle !== rolle) return <KeinZugriff rolle={rolle} />

  return (
    <div className="min-h-screen bg-ink-50 text-ink-900">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] lg:block"><Seitenleiste rolle={rolle} /></aside>
      <AnimatePresence>
        {mobil && (
          <motion.div className="fixed inset-0 z-[80] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-ink-950/60" onClick={() => setMobil(false)} />
            <motion.aside className="absolute inset-y-0 left-0 w-[280px]" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', stiffness: 320, damping: 34 }}>
              <Seitenleiste rolle={rolle} onNav={() => setMobil(false)} />
              <button className="absolute top-5 -right-12 flex size-10 items-center justify-center rounded-full bg-white" onClick={() => setMobil(false)} aria-label="Menü schließen"><X className="size-5" /></button>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="min-w-0 overflow-x-clip lg:pl-[264px]">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-ink-100 bg-white/85 px-4 backdrop-blur-xl sm:px-8">
          <button className="flex size-10 items-center justify-center rounded-full hover:bg-ink-100 lg:hidden" onClick={() => setMobil(true)} aria-label="Menü öffnen"><Menu className="size-5" /></button>
          <div className="relative hidden max-w-md flex-1 sm:block">
            <Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-400" />
            <input className="h-10 w-full rounded-full bg-ink-50 pr-4 pl-11 text-sm outline-none ring-brand-500/20 focus:bg-white focus:ring-4" placeholder={rolle === 'admin' ? 'Leads, Händler, Nutzer suchen' : 'Suchen'} />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button className="relative flex size-10 items-center justify-center rounded-full hover:bg-ink-100" aria-label="Benachrichtigungen"><Bell className="size-5" /><span className="absolute top-2 right-2.5 size-2 rounded-full bg-danger-500 ring-2 ring-white" /></button>
            <div className="flex items-center gap-3 rounded-full py-1 pr-1 pl-3 hover:bg-ink-50">
              <div className="hidden text-right sm:block">
                <p className="text-sm leading-tight font-bold">{s.nutzer ? `${s.nutzer.vorname} ${s.nutzer.nachname}` : ''}</p>
                <p className="text-xs text-ink-500">{ROLLEN_TEXT[rolle]}</p>
              </div>
              <Avatar name={s.nutzer ? `${s.nutzer.vorname} ${s.nutzer.nachname}` : '?'} farbe={s.nutzer?.avatarFarbe} />
            </div>
            <button className="flex size-10 items-center justify-center rounded-full text-ink-500 hover:bg-ink-100" aria-label="Abmelden" title="Abmelden" onClick={() => { s.abmelden(); nav('/') }}><LogOut className="size-5" /></button>
          </div>
        </header>
        <motion.main key={pathname} className="px-4 py-6 sm:px-8 sm:py-8" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
          <Outlet />
        </motion.main>
      </div>
    </div>
  )
}

/** Seitenrahmen innerhalb eines Portals */
export function PortalSeite({ titel, untertitel, aktionen, children, zurueck }: { titel: string; untertitel?: ReactNode; aktionen?: ReactNode; children: ReactNode; zurueck?: { to: string; label: string } }) {
  return (
    <div className="mx-auto max-w-[1400px]">
      {zurueck && <Link to={zurueck.to} className="mb-3 inline-flex text-sm font-bold text-ink-500 hover:text-ink-900">← {zurueck.label}</Link>}
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="h-section text-3xl sm:text-4xl">{titel}</h1>
          {untertitel && <p className="mt-1.5 text-ink-500">{untertitel}</p>}
        </div>
        {aktionen && <div className="flex flex-wrap gap-2">{aktionen}</div>}
      </div>
      {children}
    </div>
  )
}

/** Hinweis, wenn die aktuelle Demo-Rolle nicht passt, mit Ein-Klick-Wechsel */
function KeinZugriff({ rolle }: { rolle: Exclude<Rolle, 'besucher'> }) {
  const s = useSession()
  const nav = useNavigate()
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950 p-6 text-white">
      <div className="max-w-md text-center">
        <Logo className="justify-center" />
        <h1 className="h-section mt-8 text-4xl">{PORTAL_NAV[rolle].titel}</h1>
        <p className="mt-4 text-white/65">Dieser Bereich ist für die Rolle „{ROLLEN_TEXT[rolle]}“. In der Vorschau kannst du mit einem Klick in diese Rolle wechseln.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button groesse="lg" magnetisch onClick={() => { s.alsRolle(rolle); nav(STARTSEITE_JE_ROLLE[rolle]) }}>Als {ROLLEN_TEXT[rolle]} ansehen</Button>
          <Button groesse="lg" variante="outline-dark" to="/login">Zur Anmeldung</Button>
        </div>
      </div>
    </div>
  )
}
