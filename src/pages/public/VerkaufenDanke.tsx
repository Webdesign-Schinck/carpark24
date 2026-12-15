/* W3: Danke-Seite nach dem Ankauf-Funnel. Spezifikation: planung/BAUPLAN.md, Abschnitt W3. */
import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Phone, CalendarCheck, HandCoins, BadgeEuro, Star, MapPin, BadgeCheck, UserRound, Clock } from 'lucide-react'
import { useDb } from '@/api/db'
import { haendlerById, leadById } from '@/api/selectors'
import { euro, ez, zahl, datumZeit } from '@/lib/format'
import { Badge, Button, HaendlerBadge } from '@/components/ui'
import { CountUp, Reveal, WordReveal } from '@/components/motion'
import { useSession } from '@/store/session'

const SCHRITTE = [
  { icon: Phone, titel: 'Anruf innerhalb von 2 Stunden', text: 'Dein Ansprechpartner meldet sich werktags zwischen 8 und 19 Uhr, klärt offene Fragen und bestätigt deinen Termin.' },
  { icon: CalendarCheck, titel: 'Besichtigung', text: 'Entweder bei dir vor Ort oder beim Händler. Dauert etwa 20 Minuten, ein Gutachter ist nicht nötig.' },
  { icon: HandCoins, titel: 'Verbindliches Angebot', text: 'Direkt nach der Besichtigung bekommst du ein festes Angebot. Du kannst in Ruhe vergleichen und entscheiden.' },
  { icon: BadgeEuro, titel: 'Auszahlung per Echtzeitüberweisung', text: 'Bei Annahme ist das Geld sofort auf deinem Konto. Abholung und Abmeldung übernehmen wir kostenlos.' },
]

export default function VerkaufenDanke() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const s = useSession()
  const lead = useDb((db) => leadById(db, id))
  const haendler = useDb((db) => haendlerById(db, lead?.haendlerId))

  if (!lead)
    return (
      <section className="container-x pt-44 pb-32 text-center">
        <h1 className="h-display text-4xl sm:text-6xl">Diesen Vorgang finden wir nicht.</h1>
        <p className="mx-auto mt-5 max-w-md text-white/60">Möglicherweise wurden die Demo-Daten zurückgesetzt. Du kannst jederzeit eine neue Anfrage starten.</p>
        <div className="mt-8"><Button to="/verkaufen" magnetisch groesse="lg">Neue Anfrage starten</Button></div>
      </section>
    )

  const f = lead.fahrzeug
  const vorname = lead.verkaeufer.name.split(' ')[0]
  const alsThomas = () => {
    s.alsRolle('privat')
    nav(`/konto/anfragen/${lead.id}`)
  }

  return (
    <div className="bg-ink-950 pb-28 text-white">
      {/* Bestätigung */}
      <section className="relative overflow-hidden pt-32 pb-16 sm:pt-40">
        <div className="bg-lines absolute inset-0" />
        <div className="absolute top-10 left-1/2 size-[560px] -translate-x-1/2 rounded-full bg-success-500/15 blur-[130px]" />
        <div className="container-x relative text-center">
          <motion.svg viewBox="0 0 96 96" className="mx-auto size-24" initial="aus" animate="an" aria-hidden>
            <motion.circle cx="48" cy="48" r="42" fill="none" stroke="currentColor" strokeWidth="4" className="text-success-500"
              variants={{ aus: { pathLength: 0 }, an: { pathLength: 1 } }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} />
            <motion.path d="M29 50 42 63 68 34" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="text-success-500"
              variants={{ aus: { pathLength: 0 }, an: { pathLength: 1 } }} transition={{ duration: 0.6, delay: 0.7, ease: [0.16, 1, 0.3, 1] }} />
          </motion.svg>
          <WordReveal as="h1" text={`Danke, ${vorname}.\nDeine Anfrage ist raus.`} className="h-display mt-8 text-5xl sm:text-7xl" delay={0.3} />
          <Reveal delay={0.7}>
            <p className="mx-auto mt-6 max-w-xl text-lg text-white/65">Wir haben deine Angaben geprüft und weitergeleitet. Eine Bestätigung ist an <strong className="text-white">{lead.verkaeufer.email}</strong> unterwegs.</p>
            <div className="mt-8 inline-flex flex-col items-center rounded-3xl bg-white/6 px-10 py-5 ring-1 ring-white/10">
              <span className="text-[0.7rem] font-bold tracking-[0.2em] text-white/50 uppercase">Deine Vorgangsnummer</span>
              <span className="h-display mt-1 text-4xl sm:text-5xl">{lead.id}</span>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="container-x">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Fahrzeug und Preisspanne */}
          <Reveal>
            <div className="h-full overflow-hidden rounded-xl3 bg-gradient-to-b from-brand-600 to-brand-700 p-7 sm:p-8">
              <p className="text-[0.7rem] font-bold tracking-[0.2em] text-white/70 uppercase">Deine Preisspanne</p>
              <h2 className="h-card mt-2 text-2xl sm:text-3xl">{f.marke} {f.modell}{f.variante && <span className="font-medium text-white/70"> {f.variante}</span>}</h2>
              <p className="mt-1 text-sm text-white/75">EZ {ez(f.erstzulassung)}, {zahl(f.kilometer)} km, {f.kraftstoff}, Zustand {f.zustand}</p>
              <p className="price mt-6 text-4xl leading-tight sm:text-5xl">
                <CountUp wert={lead.schaetzung.min} format={(v) => euro(Math.round(v))} /><br />
                <span className="text-2xl text-white/60 sm:text-3xl">bis </span><CountUp wert={lead.schaetzung.max} format={(v) => euro(Math.round(v))} />
              </p>
              <p className="mt-6 border-t border-white/15 pt-4 text-xs leading-relaxed text-white/70">Automatische Schätzung. Das verbindliche Angebot erhältst du nach der Besichtigung.</p>
            </div>
          </Reveal>

          {/* Empfänger */}
          <Reveal delay={0.1}>
            <div className="card-dark flex h-full flex-col p-7 sm:p-8">
              <p className="text-[0.7rem] font-bold tracking-[0.2em] text-white/50 uppercase">Deine Anfrage geht an</p>
              {haendler ? (
                <>
                  <div className="mt-5 flex items-center gap-4">
                    <HaendlerBadge kuerzel={haendler.kuerzel} farbe={haendler.farbe} groesse={64} />
                    <div className="min-w-0">
                      <h2 className="h-card flex flex-wrap items-center gap-2 text-2xl">{haendler.firma}{haendler.verifiziert && <BadgeCheck className="size-5 text-brand-400" />}</h2>
                      <p className="mt-0.5 flex items-center gap-1.5 text-sm text-white/60"><MapPin className="size-4" />{haendler.plz} {haendler.ort}</p>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {haendler.eigenbetrieb ? <Badge ton="brand">Eigener Ankauf</Badge> : <Badge ton="info">Partnerhändler</Badge>}
                    <Badge ton="signal"><Star className="size-3 fill-current" />{haendler.bewertung.toLocaleString('de-DE')} ({haendler.anzahlBewertungen})</Badge>
                  </div>
                  <p className="mt-5 text-sm leading-relaxed text-white/65">{haendler.beschreibung}</p>
                </>
              ) : (
                <div className="mt-5 flex items-start gap-4">
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white/8"><Clock className="size-7 text-white/70" /></span>
                  <div>
                    <h2 className="h-card text-2xl">Wir suchen den passenden Händler</h2>
                    <p className="mt-2 text-sm leading-relaxed text-white/65">Für dein Fahrzeug prüfen wir gerade, welcher Händler im Netzwerk am besten passt. Du hörst heute noch von uns.</p>
                  </div>
                </div>
              )}
              {lead.wunsch && <p className="mt-auto pt-6 text-xs text-white/45">Anfrage vom {datumZeit(lead.erstelltAm)}</p>}
            </div>
          </Reveal>
        </div>

        {/* Zeitleiste */}
        <div className="mt-20">
          <Reveal><span className="eyebrow text-brand-400"><span className="h-px w-6 bg-current" />Was passiert jetzt</span></Reveal>
          <WordReveal text="So geht es weiter." className="h-section mt-3 text-4xl sm:text-5xl" />
          <ol className="relative mt-10 grid gap-5 md:grid-cols-4">
            {SCHRITTE.map((st, i) => (
              <Reveal as="li" key={st.titel} delay={i * 0.1} className="relative">
                <div className="card-dark h-full p-6">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-500/20 text-brand-300"><st.icon className="size-6" /></span>
                  <p className="mt-5 text-xs font-extrabold tracking-widest text-white/35">SCHRITT {i + 1}</p>
                  <h3 className="h-card mt-1 text-lg">{st.titel}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/60">{st.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>

        {/* Konto */}
        <Reveal className="mt-16">
          <div className="relative overflow-hidden rounded-xl3 bg-white p-8 text-ink-900 sm:p-12">
            <div className="absolute -top-24 -right-24 size-80 rounded-full bg-brand-100 blur-3xl" />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
              <div>
                <h2 className="h-section text-3xl sm:text-4xl">Angebote online verfolgen</h2>
                <p className="mt-3 max-w-xl text-ink-500">Lege kostenlos ein Konto an. Dort siehst du Angebote, Termine und Nachrichten deines Händlers an einem Ort und kannst direkt zusagen oder ablehnen.</p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <Button to="/registrieren" variante="primary" groesse="lg" magnetisch>Konto anlegen</Button>
                <Button variante="outline" groesse="lg" icon={<UserRound className="size-5" />} onClick={alsThomas}>Als Thomas ansehen</Button>
              </div>
            </div>
            <p className="relative mt-5 text-xs text-ink-400">Vorschau-Hinweis: "Als Thomas ansehen" wechselt in die Demo-Rolle Verkäufer und öffnet diese Anfrage im Kundenkonto.</p>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
