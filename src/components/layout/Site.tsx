/* =========================================================
   Layouts für die öffentliche Website (dunkel) und die Börse (hell).
   Beide haben: Header der sich beim Scrollen versteckt, WhatsApp-Button,
   Kontaktformular am Seitenende, Footer.
   ========================================================= */
import { useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { Heart, Menu, X, Phone, Mail, MapPin, ArrowRight, UserRound, Search, Megaphone, Lightbulb, Store, Zap } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Button, Logo, WhatsAppIcon, Feld, Textfeld, Checkbox } from '@/components/ui'
import { Reveal, WordReveal, Marquee } from '@/components/motion'
import { HAUPTNAV, STARTSEITE_JE_ROLLE } from './navigation'
import { useSession } from '@/store/session'
import { useToast } from '@/store/toast'
import { useDb } from '@/api/db'

export const KONTAKT = { telefon: '089 2424 2424', telefonLink: 'tel:+498924242424', whatsapp: 'https://wa.me/4989242424242', email: 'hallo@carpark24.demo' }

/* ---------- Header ---------- */
function Header({ hell }: { hell: boolean }) {
  const { scrollY } = useScroll()
  const [versteckt, setVersteckt] = useState(false)
  const [gescrollt, setGescrollt] = useState(false)
  const [menue, setMenue] = useState(false)
  const s = useSession()
  const merkAnzahl = useDb((db) => (db.merkliste[s.merkKey] ?? []).length)

  useMotionValueEvent(scrollY, 'change', (y) => {
    const vorher = scrollY.getPrevious() ?? 0
    setVersteckt(y > vorher && y > 160 && !menue)
    setGescrollt(y > 24)
  })

  const dunkelText = hell || false
  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-[70] px-3 pt-3 sm:px-5"
        animate={{ y: versteckt ? '-120%' : '0%' }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className={cn('mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 rounded-full px-3 pl-5 transition-all duration-500',
          gescrollt || hell ? (dunkelText ? 'bg-white/85 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.18)] ring-1 ring-ink-100 backdrop-blur-xl' : 'bg-ink-900/75 ring-1 ring-white/10 backdrop-blur-xl') : 'bg-transparent',
          dunkelText ? 'text-ink-900' : 'text-white')}>
          <Link to="/" aria-label="CarPark24 Startseite"><Logo /></Link>
          <nav className="hidden items-center gap-1 lg:flex">
            {HAUPTNAV.map((n) => (
              <NavLink key={n.to} to={n.to} className={({ isActive }) => cn('relative rounded-full px-4 py-2 text-[0.92rem] font-semibold transition', isActive ? (dunkelText ? 'bg-ink-100' : 'bg-white/10') : 'opacity-75 hover:opacity-100')}>
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-1.5">
            <Link to="/merkliste" className="relative hidden size-11 items-center justify-center rounded-full transition hover:bg-current/10 sm:flex" aria-label="Merkliste">
              <Heart className="size-5" />
              {merkAnzahl > 0 && <span className="absolute top-1.5 right-1.5 flex size-4.5 items-center justify-center rounded-full bg-brand-500 text-[0.65rem] font-bold text-white">{merkAnzahl}</span>}
            </Link>
            <Link to={s.angemeldet ? STARTSEITE_JE_ROLLE[s.rolle] : '/login'} className="hidden h-11 items-center gap-2 rounded-full px-4 text-sm font-bold transition hover:bg-current/10 sm:flex">
              <UserRound className="size-5" />{s.angemeldet ? (s.nutzer?.vorname ?? 'Konto') : 'Anmelden'}
            </Link>
            <span className="hidden md:block"><Button to="/verkaufen" groesse="md" magnetisch>Auto verkaufen</Button></span>
            <button className="flex size-11 items-center justify-center rounded-full lg:hidden" onClick={() => setMenue(true)} aria-label="Menü öffnen"><Menu /></button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Sidebar: wenige, klare Punkte mit Icons */}
      <AnimatePresence>
        {menue && <MobileSidebar onClose={() => setMenue(false)} merkAnzahl={merkAnzahl} />}
      </AnimatePresence>
    </>
  )
}

/* ---------- Mobile Sidebar ---------- */
function MobileSidebar({ onClose, merkAnzahl }: { onClose: () => void; merkAnzahl: number }) {
  const s = useSession()
  const { pathname } = useLocation()
  const links = [
    { to: '/boerse', label: 'Auto kaufen', text: 'Alle Fahrzeuge in der Börse', icon: Search },
    { to: '/inserieren', label: 'Privat inserieren', text: 'Kostenlos, mit KI-Assistent', icon: Megaphone },
    { to: '/merkliste', label: 'Merkliste', text: merkAnzahl ? `${merkAnzahl} gemerkt` : 'Deine Favoriten', icon: Heart, zahl: merkAnzahl },
    { to: '/so-funktionierts', label: "So funktioniert's", text: 'In 4 Schritten zum Verkauf', icon: Lightbulb },
    { to: '/fuer-haendler', label: 'Für Händler', text: 'Leads und Kunden gewinnen', icon: Store },
  ]
  return (
    <>
      <motion.div className="fixed inset-0 z-[87] bg-ink-950/60 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.aside role="dialog" aria-modal="true" aria-label="Menü"
        className="fixed inset-y-0 right-0 z-[88] flex w-[88vw] max-w-[360px] flex-col overflow-y-auto bg-ink-900 text-white shadow-2xl ring-1 ring-white/10 lg:hidden"
        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 380, damping: 38 }}>
        <div className="flex items-center justify-between px-5 pt-5">
          <Logo />
          <button onClick={onClose} className="flex size-10 items-center justify-center rounded-full bg-white/10" aria-label="Menü schließen"><X className="size-5" /></button>
        </div>

        {/* Hauptaktion */}
        <Link to="/verkaufen" onClick={onClose} className="relative mx-4 mt-6 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-500 to-brand-700 p-5">
          <span className="absolute -top-8 -right-6 size-28 rounded-full bg-white/15 blur-xl" />
          <span className="relative flex items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-brand-600"><Zap className="size-6" /></span>
            <span className="flex-1"><span className="block text-lg font-extrabold">Auto verkaufen</span><span className="text-sm text-white/80">Preis in 10 Sekunden</span></span>
            <ArrowRight className="size-5" />
          </span>
        </Link>

        <nav className="mt-4 px-2">
          {links.map((l, i) => {
            const aktiv = pathname.startsWith(l.to)
            return (
              <motion.div key={l.to} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.04 }}>
                <Link to={l.to} onClick={onClose} className={cn('flex items-center gap-3.5 rounded-2xl px-3 py-3 transition', aktiv ? 'bg-white/10' : 'hover:bg-white/[0.06]')}>
                  <span className={cn('relative flex size-11 shrink-0 items-center justify-center rounded-2xl', aktiv ? 'bg-brand-500 text-white' : 'bg-white/[0.07] text-brand-300')}>
                    <l.icon className="size-5" />
                    {!!l.zahl && <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-brand-500 text-[0.65rem] font-bold text-white ring-2 ring-ink-900">{l.zahl}</span>}
                  </span>
                  <span className="min-w-0"><span className="block font-bold">{l.label}</span><span className="block truncate text-xs text-white/50">{l.text}</span></span>
                </Link>
              </motion.div>
            )
          })}
        </nav>

        <div className="mt-auto space-y-3 border-t border-white/8 p-4">
          <Link to={s.angemeldet ? STARTSEITE_JE_ROLLE[s.rolle] : '/login'} onClick={onClose} className="flex items-center gap-3 rounded-2xl bg-white/[0.06] px-3 py-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-white/10"><UserRound className="size-5" /></span>
            <span className="flex-1 font-bold">{s.angemeldet ? `Mein Bereich${s.nutzer ? `, ${s.nutzer.vorname}` : ''}` : 'Anmelden oder registrieren'}</span>
            <ArrowRight className="size-4 text-white/50" />
          </Link>
          <div className="grid grid-cols-2 gap-2">
            <a href={KONTAKT.telefonLink} className="flex items-center justify-center gap-2 rounded-full bg-white/10 py-3 text-sm font-bold"><Phone className="size-4" />Anrufen</a>
            <a href={KONTAKT.whatsapp} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-full bg-whatsapp py-3 text-sm font-bold text-white"><WhatsAppIcon className="size-5" />WhatsApp</a>
          </div>
        </div>
      </motion.aside>
    </>
  )
}

/* ---------- WhatsApp schwebend ---------- */
export function WhatsAppButton() {
  return (
    <a href={KONTAKT.whatsapp} target="_blank" rel="noreferrer" aria-label="Per WhatsApp schreiben" data-cursor="Chat"
      className="group fixed right-4 bottom-5 z-[75] flex h-14 items-center gap-0 overflow-hidden rounded-full bg-whatsapp pr-0 pl-4 text-white shadow-[0_12px_32px_-8px_rgb(37_211_102/0.7)] transition-all duration-500 hover:gap-2 hover:pr-5 animate-pulse-ring sm:right-6 sm:bottom-6">
      <WhatsAppIcon className="size-7 shrink-0" />
      <span className="max-w-0 overflow-hidden text-sm font-bold whitespace-nowrap transition-all duration-500 group-hover:max-w-40">WhatsApp schreiben</span>
      <span className="w-4 shrink-0 group-hover:w-0" />
    </a>
  )
}

/* ---------- Kontaktformular am Seitenende ---------- */
export function KontaktSektion({ hell = false }: { hell?: boolean }) {
  const toast = useToast()
  const [gesendet, setGesendet] = useState(false)
  const [laedt, setLaedt] = useState(false)
  const [ok, setOk] = useState(false)
  return (
    <section id="kontakt" className={cn('relative overflow-hidden py-24 sm:py-32', hell ? 'bg-ink-50 text-ink-900' : 'bg-ink-900 text-white')}>
      <div className={cn('absolute -top-40 -right-40 size-[520px] rounded-full blur-3xl', hell ? 'bg-brand-100' : 'bg-brand-500/15')} />
      <div className="container-x relative grid gap-14 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <span className={cn('eyebrow', hell ? 'text-brand-600' : 'text-brand-400')}><span className="h-px w-6 bg-current" />Kontakt</span>
          <WordReveal as="h2" text={'Fragen? Wir sind\nfür dich da.'} className="h-section mt-4 text-5xl sm:text-6xl" />
          <p className={cn('mt-6 max-w-md text-lg', hell ? 'text-ink-500' : 'text-white/65')}>Ob Ankauf, Inserat oder Händlerpartnerschaft: Schreib uns, wir melden uns in der Regel innerhalb von zwei Stunden.</p>
          <div className="mt-10 flex flex-col gap-4">
            <a href={KONTAKT.telefonLink} className="group flex items-center gap-4"><span className={cn('flex size-12 items-center justify-center rounded-2xl transition group-hover:bg-brand-500 group-hover:text-white', hell ? 'bg-white' : 'bg-white/8')}><Phone className="size-5" /></span><span className="font-bold">{KONTAKT.telefon}</span></a>
            <a href={`mailto:${KONTAKT.email}`} className="group flex items-center gap-4"><span className={cn('flex size-12 items-center justify-center rounded-2xl transition group-hover:bg-brand-500 group-hover:text-white', hell ? 'bg-white' : 'bg-white/8')}><Mail className="size-5" /></span><span className="font-bold">{KONTAKT.email}</span></a>
            <span className="flex items-center gap-4"><span className={cn('flex size-12 items-center justify-center rounded-2xl', hell ? 'bg-white' : 'bg-white/8')}><MapPin className="size-5" /></span><span className="font-bold">Am Parkhaus 24, 80939 München</span></span>
          </div>
          <Button href={KONTAKT.whatsapp} groesse="lg" magnetisch className="mt-10 bg-whatsapp text-white hover:bg-whatsapp hover:brightness-95" icon={<WhatsAppIcon className="relative size-6" />}>Per WhatsApp schreiben</Button>
        </div>
        <Reveal>
          <form className={cn('rounded-xl3 p-6 sm:p-10', hell ? 'bg-white shadow-xl shadow-ink-900/5' : 'border border-white/10 bg-white/[0.04] backdrop-blur')}
            onSubmit={async (e) => {
              e.preventDefault()
              setLaedt(true)
              await new Promise((r) => setTimeout(r, 900))
              setLaedt(false)
              setGesendet(true)
              toast('Nachricht gesendet. Wir melden uns!')
            }}>
            {gesendet ? (
              <div className="flex min-h-80 flex-col items-center justify-center text-center">
                <span className="flex size-16 items-center justify-center rounded-full bg-success-500 text-white"><svg viewBox="0 0 24 24" className="size-8"><path d="M5 12.5 10 17l9-10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg></span>
                <p className="h-card mt-6 text-2xl">Danke für deine Nachricht!</p>
                <p className={cn('mt-2', hell ? 'text-ink-500' : 'text-white/60')}>Wir melden uns schnellstmöglich bei dir.</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <Feld dunkel={!hell} label="Name" required placeholder="Max Mustermann" />
                <Feld dunkel={!hell} label="Telefon" type="tel" placeholder="0151 1234567" />
                <div className="sm:col-span-2"><Feld dunkel={!hell} label="E-Mail" type="email" required placeholder="max@beispiel.de" /></div>
                <div className="sm:col-span-2"><Textfeld dunkel={!hell} label="Nachricht" required placeholder="Worum geht es?" /></div>
                <div className="sm:col-span-2"><Checkbox dunkel={!hell} checked={ok} onChange={setOk} label={<>Ich stimme der Verarbeitung meiner Daten gemäß <Link to="/datenschutz" className="underline">Datenschutzerklärung</Link> zu.</>} /></div>
                <div className="sm:col-span-2"><Button type="submit" groesse="lg" block laedt={laedt} disabled={!ok} iconRechts={<ArrowRight className="size-5" />}>Nachricht senden</Button></div>
              </div>
            )}
          </form>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- Footer ---------- */
function Footer() {
  const spalten = [
    { titel: 'Verkaufen', links: [['Auto verkaufen', '/verkaufen'], ['Sofortankauf', '/verkaufen'], ['Inserat erstellen', '/inserieren'], ['Preise', '/preise']] },
    { titel: 'Kaufen', links: [['Fahrzeugbörse', '/boerse'], ['Händlerverzeichnis', '/haendler'], ['Merkliste', '/merkliste']] },
    { titel: 'Für Händler', links: [['Partner werden', '/fuer-haendler'], ['Händlerportal', '/portal'], ['Pakete', '/preise']] },
    { titel: 'CarPark24', links: [["So funktioniert's", '/so-funktionierts'], ['Über uns', '/ueber-uns'], ['Kontakt', '/kontakt'], ['Impressum', '/impressum'], ['Datenschutz', '/datenschutz'], ['AGB', '/agb']] },
  ]
  return (
    <footer className="relative overflow-hidden bg-ink-950 pt-20 text-white">
      <div className="container-x grid gap-12 pb-16 lg:grid-cols-[1.3fr_2fr]">
        <div>
          <Logo />
          <p className="mt-5 max-w-sm text-white/55">Auto verkaufen, kaufen und vermitteln. Mit eigenem Ankauf und einem Netzwerk geprüfter Händler aus der Region.</p>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {spalten.map((s) => (
            <div key={s.titel}>
              <p className="text-sm font-bold text-white/40">{s.titel}</p>
              <ul className="mt-4 space-y-2.5">
                {s.links.map(([l, to]) => <li key={l}><Link to={to!} className="text-[0.95rem] font-semibold text-white/80 transition hover:text-white">{l}</Link></li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <Marquee dauer={50} className="border-y border-white/8 py-6">
        {['Sofortankauf', 'Fahrzeugbörse', 'Händlernetzwerk', 'Kostenlose Bewertung', 'Abholung inklusive', 'Geprüfte Händler'].map((t) => (
          <span key={t} className="h-display mx-8 flex items-center gap-8 text-5xl text-white/10 sm:text-7xl">{t}<span className="size-3 rounded-full bg-brand-500" /></span>
        ))}
      </Marquee>
      <div className="container-x flex flex-col items-start justify-between gap-3 py-8 text-sm text-white/40 sm:flex-row sm:items-center">
        <span>© {new Date().getFullYear()} CarPark24 · Vorschau von Webdesign Schinck, alle Daten sind erfunden</span>
        <span>Made in München</span>
      </div>
    </footer>
  )
}

/* ---------- Layouts ---------- */
export function SiteLayout({ hell = false, ohneKontakt = false }: { hell?: boolean; ohneKontakt?: boolean }) {
  const { pathname } = useLocation()
  return (
    <div className={cn('min-h-screen', hell ? 'bg-ink-50 text-ink-900' : 'bg-ink-950 text-white')}>
      <Header hell={hell} />
      <main key={pathname}><Outlet /></main>
      {!ohneKontakt && <KontaktSektion hell={hell} />}
      <Footer />
      <WhatsAppButton />
    </div>
  )
}

/** Einfacher Seitenkopf für Unterseiten (dunkel oder hell) */
export function Seitenkopf({ eyebrow, titel, text, hell, children }: { eyebrow?: string; titel: string; text?: ReactNode; hell?: boolean; children?: ReactNode }) {
  return (
    <section className={cn('relative overflow-hidden pt-36 pb-14 sm:pt-44', hell ? 'bg-ink-50 text-ink-900' : 'bg-ink-950 text-white')}>
      {!hell && <div className="bg-lines absolute inset-0" />}
      <div className="container-x relative">
        {eyebrow && <span className={cn('eyebrow', hell ? 'text-brand-600' : 'text-brand-400')}><span className="h-px w-6 bg-current" />{eyebrow}</span>}
        <WordReveal as="h1" text={titel} className="h-display mt-4 max-w-5xl text-5xl sm:text-7xl" />
        {text && <Reveal delay={0.3}><p className={cn('mt-6 max-w-2xl text-lg', hell ? 'text-ink-500' : 'text-white/65')}>{text}</p></Reveal>}
        {children}
      </div>
    </section>
  )
}
