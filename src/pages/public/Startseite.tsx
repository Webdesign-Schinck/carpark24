/* =========================================================
   W1 Startseite (Referenz für den Motion-Standard, dunkler Auftritt).
   Abschnitte: Hero mit Schnellbewertung, Markenlaufband, drei Wege, Ablauf,
   gegenläufige Schrift, Neu im Park, Zahlen, Händler-Teaser, Stimmen, FAQ.
   ========================================================= */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Zap, Handshake, Megaphone, Star, ShieldCheck, Clock, Truck, Plus, BadgeCheck } from 'lucide-react'
import { CountUp, CurtainImage, Marquee, Reveal, ScrollText, TiltCard, WordReveal } from '@/components/motion'
import { Abschnitt, Button, PfeilLink } from '@/components/ui'
import { FahrzeugKarte } from '@/components/fahrzeug/FahrzeugKarte'
import { useDb } from '@/api/db'
import { aktiveFahrzeuge } from '@/api/selectors'
import { BELIEBTE_MARKEN } from '@/lib/marken'
import { Konfigurator } from '@/components/fahrzeug/Konfigurator'
import { MarkenLogo } from '@/components/fahrzeug/Marken'
import { asset, euro } from '@/lib/format'
import { cn } from '@/lib/cn'

/* ---------- Hero: kleine Headline, Konfigurator mit Live-Preis im Mittelpunkt ---------- */
function Hero() {
  return (
    <section className="relative overflow-hidden bg-ink-950 pt-24 pb-14 sm:pt-28 lg:pb-20">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_10%,#1b2a55_0%,transparent_55%)]" />
      <div className="bg-lines absolute inset-0 opacity-40" />
      <div className="container-x relative grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:gap-14">
        <div className="min-w-0">
          <motion.span className="eyebrow text-brand-400" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1, duration: 0.7 }}>
            <span className="h-px w-6 bg-current" />Ankauf · Börse · Händlernetzwerk
          </motion.span>
          <WordReveal as="h1" text="Was ist dein Auto wert?" className="h-display mt-3 text-[1.9rem] leading-[1.05] text-white sm:text-[2.5rem]" delay={0.15} stagger={0.05} />
          <Reveal delay={0.3}><p className="mt-2 text-white/65 sm:text-lg">Marke wählen, Preis sehen. Kostenlos, ohne Anmeldung, in 10 Sekunden.</p></Reveal>
          <Reveal delay={0.4} className="mt-3 hidden flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-white/65 sm:flex">
            <span className="flex items-center gap-1.5"><span className="flex">{[0, 1, 2, 3, 4].map((i) => <Star key={i} className="size-3.5 fill-signal-500 text-signal-500" />)}</span><b className="text-white">4,9</b> aus 412 Bewertungen</span>
            <span className="flex items-center gap-1.5"><ShieldCheck className="size-4 text-brand-400" />Geprüfte Händler</span>
            <span className="flex items-center gap-1.5"><Truck className="size-4 text-brand-400" />Abholung gratis</span>
          </Reveal>
          <Reveal delay={0.25} className="mt-5"><Konfigurator /></Reveal>
        </div>

        {/* Bild mit Live-Hinweisen (ab Desktop) */}
        <Reveal delay={0.3} className="relative hidden lg:block">
          <CurtainImage src={asset('img/szenen/cp24-hero.jpg')} alt="Sportwagen in einer Tiefgarage" className="aspect-[4/4.6] rounded-xl3" curtainClass="bg-ink-800" parallax={40} />
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.3, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="absolute bottom-8 -left-8 flex items-center gap-3 rounded-2xl bg-white p-3 pr-5 text-ink-900 shadow-2xl">
            <MarkenLogo marke="BMW" className="size-11 shadow-none" />
            <span><span className="block text-xs text-ink-500">Gerade angekauft in München</span><span className="block font-bold">BMW 320d · <span className="price">18.400 €</span></span></span>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.6, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-8 -right-4 rounded-2xl bg-ink-900/85 p-4 text-white shadow-2xl ring-1 ring-white/10 backdrop-blur">
            <span className="flex items-center gap-2 text-xs text-white/60"><Clock className="size-3.5" />Im Schnitt bis zum Angebot</span>
            <span className="price mt-1 block text-3xl"><CountUp wert={2} format={(v) => `${Math.round(v)} Std.`} /></span>
          </motion.div>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- Markenleiste mit Original-Logos ---------- */
function MarkenLeiste() {
  const nav = useNavigate()
  return (
    <div className="border-y border-white/8 bg-ink-950 py-6">
      <Marquee dauer={50}>
        {BELIEBTE_MARKEN.map((m) => (
          <button key={m} type="button" onClick={() => nav(`/boerse?marke=${encodeURIComponent(m)}`)} className="group mx-3 flex items-center gap-3 rounded-full py-1 pr-5 pl-1 transition hover:bg-white/[0.06]" aria-label={`${m} in der Börse`}>
            <MarkenLogo dekorativ marke={m} className="size-12 rounded-full p-2 transition group-hover:scale-110" />
            <span className="h-card text-lg text-white/45 transition group-hover:text-white">{m}</span>
          </button>
        ))}
      </Marquee>
    </div>
  )
}

/* ---------- Drei Wege ---------- */
const WEGE = [
  { icon: Zap, titel: 'Sofort verkaufen', text: 'Wir kaufen dein Auto selbst. Verbindliches Angebot nach kurzer Besichtigung, Auszahlung per Echtzeitüberweisung.', punkte: ['Angebot in 24 Stunden', 'Abholung und Abmeldung gratis', 'Keine Gebühren'], cta: 'Angebot anfragen', to: '/verkaufen?wunsch=sofortverkauf', farbe: 'from-brand-500 to-brand-700' },
  { icon: Handshake, titel: 'Vermitteln lassen', text: 'Wir bringen dich mit passenden Händlern aus unserem Netzwerk zusammen, die gezielt dein Modell suchen.', punkte: ['Mehrere Händler, ein Formular', 'Du entscheidest', 'Termin vor Ort oder bei dir'], cta: 'Vermittlung starten', to: '/verkaufen?wunsch=vermittlung', farbe: 'from-[#7b61ff] to-[#4b33d1]' },
  { icon: Megaphone, titel: 'Selbst inserieren', text: 'Du willst den letzten Euro? Inseriere kostenlos in der Börse, unser KI-Assistent schreibt die Beschreibung.', punkte: ['Basis-Inserat kostenlos', 'KI-Assistent für Texte', 'Chat mit Interessenten'], cta: 'Inserat erstellen', to: '/inserieren', farbe: 'from-[#16b878] to-[#0b7a4d]' },
]

function DreiWege() {
  return (
    <section className="relative bg-ink-950 py-24 sm:py-36">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <Abschnitt dunkel eyebrow="Drei Wege zum Verkauf" titel={<WordReveal as="span" text={'Du entscheidest,\nwie du verkaufst.'} />} />
          <Reveal><p className="max-w-sm text-white/60">Ein Formular, drei Möglichkeiten. Du kannst jederzeit wechseln, ohne Kosten und ohne Verpflichtung.</p></Reveal>
        </div>
        <div className="mt-16 grid gap-5 lg:grid-cols-3">
          {WEGE.map((w, i) => (
            <Reveal key={w.titel} delay={i * 0.12}>
              <TiltCard className="h-full rounded-xl3">
                <div className="card-dark flex h-full flex-col rounded-xl3 p-7 sm:p-9">
                  <span className={cn('flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg', w.farbe)}><w.icon className="size-7" /></span>
                  <span className="h-display mt-10 text-[5rem] leading-none text-white/[0.06]">0{i + 1}</span>
                  <h3 className="h-section -mt-6 text-3xl text-white">{w.titel}</h3>
                  <p className="mt-4 text-white/60">{w.text}</p>
                  <ul className="mt-6 space-y-2.5">
                    {w.punkte.map((p) => <li key={p} className="flex items-center gap-2.5 text-[0.95rem] font-semibold text-white/85"><BadgeCheck className="size-5 text-brand-400" />{p}</li>)}
                  </ul>
                  <div className="mt-auto pt-9"><PfeilLink to={w.to} className="text-white">{w.cta}</PfeilLink></div>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- Ablauf ---------- */
const SCHRITTE = [
  { titel: 'Daten eingeben', text: 'Marke, Modell, Kilometer und ein paar Fotos. Dauert zwei Minuten.', icon: Clock },
  { titel: 'Preisspanne sehen', text: 'Du bekommst sofort eine realistische Spanne aus aktuellen Marktdaten.', icon: Zap },
  { titel: 'Angebot erhalten', text: 'Unser Ankauf oder ein Partnerhändler meldet sich mit einem verbindlichen Angebot.', icon: Handshake },
  { titel: 'Geld erhalten', text: 'Übergabe vor Ort oder Abholung bei dir. Auszahlung sofort, Abmeldung übernehmen wir.', icon: Truck },
]
function Ablauf() {
  return (
    <section className="relative overflow-hidden bg-ink-900 py-24 sm:py-36">
      <div className="container-x grid gap-16 lg:grid-cols-2 lg:gap-24">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Abschnitt dunkel eyebrow="So einfach geht's" titel={<WordReveal as="span" text={'Vier Schritte\nbis zum Geld.'} />} />
          <CurtainImage src={asset('img/szenen/cp24-ankauf.jpg')} alt="Schlüsselübergabe beim Autoankauf" className="mt-12 aspect-[4/3] rounded-xl3"
            fallback={<div className="size-full bg-[radial-gradient(circle_at_30%_30%,#2f6bff_0%,#0c0e12_70%)]" />} />
        </div>
        <ol className="relative space-y-4">
          <span className="absolute top-8 bottom-8 left-[31px] w-px bg-gradient-to-b from-brand-500 via-white/15 to-transparent" />
          {SCHRITTE.map((s, i) => (
            <Reveal as="li" key={s.titel} delay={i * 0.1} className="relative flex gap-6 rounded-xl3 p-4 transition hover:bg-white/[0.03] sm:p-6">
              <span className="relative z-10 flex size-16 shrink-0 items-center justify-center rounded-2xl bg-ink-800 text-brand-400 ring-1 ring-white/10"><s.icon className="size-7" /></span>
              <div>
                <span className="text-sm font-bold text-brand-400">Schritt {i + 1}</span>
                <h3 className="h-section mt-1 text-3xl text-white">{s.titel}</h3>
                <p className="mt-3 max-w-md text-white/60">{s.text}</p>
              </div>
            </Reveal>
          ))}
          <Reveal className="pt-6 pl-4 sm:pl-6"><Button to="/verkaufen" groesse="lg" magnetisch iconRechts={<ArrowRight className="size-5" />}>Jetzt starten</Button></Reveal>
        </ol>
      </div>
    </section>
  )
}

/* ---------- Neu im Park ---------- */
function NeuImPark() {
  const fahrzeuge = useDb((db) => aktiveFahrzeuge(db).slice(0, 8))
  const anzahl = useDb((db) => db.fahrzeuge.filter((f) => f.status === 'aktiv').length)
  return (
    <section className="relative bg-ink-950 py-24 sm:py-36">
      <div className="container-x flex flex-wrap items-end justify-between gap-6">
        <Abschnitt dunkel eyebrow="Fahrzeugbörse" titel={<WordReveal as="span" text={'Neu im Park.'} />} text={`${anzahl} Fahrzeuge von geprüften Händlern und privat, frisch eingetroffen.`} />
        <Button to="/boerse" variante="outline-dark" groesse="lg" magnetisch iconRechts={<ArrowRight className="size-5" />}>Alle Fahrzeuge</Button>
      </div>
      <div className="scrollbar-none mt-14 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:px-8 xl:px-[max(2rem,calc((100vw_-_1320px)/2_+_2rem))]">
        {fahrzeuge.map((f, i) => (
          <Reveal key={f.id} delay={i * 0.06} className="w-[300px] shrink-0 snap-start sm:w-[340px]">
            <FahrzeugKarte f={f} dunkel />
          </Reveal>
        ))}
        <Reveal className="w-[300px] shrink-0 snap-start sm:w-[340px]">
          <a href="#/boerse" className="group flex h-full min-h-[420px] flex-col items-center justify-center gap-4 rounded-xl2 border border-dashed border-white/15 text-white transition hover:border-brand-500 hover:bg-brand-500/10">
            <span className="flex size-16 items-center justify-center rounded-full bg-brand-500 transition group-hover:scale-110"><Plus className="size-7" /></span>
            <span className="h-card text-xl">Alle {anzahl} ansehen</span>
          </a>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- Zahlen ---------- */
function Zahlen() {
  const z = [
    { wert: 2480, label: 'Fahrzeuge angekauft', format: (v: number) => Math.round(v).toLocaleString('de-DE') },
    { wert: 24, label: 'Stunden bis zum Angebot', format: (v: number) => `${Math.round(v)} h` },
    { wert: 18400000, label: 'an Verkäufer ausgezahlt', format: (v: number) => `${(v / 1e6).toLocaleString('de-DE', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} Mio. €` },
    { wert: 4.9, label: 'Kundenbewertung', format: (v: number) => v.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) },
  ]
  return (
    <section className="relative overflow-hidden bg-brand-500 py-20 text-white sm:py-28">
      <div className="bg-lines absolute inset-0 opacity-60" />
      <div className="container-x relative grid grid-cols-2 gap-10 lg:grid-cols-4">
        {z.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.1}>
            <CountUp wert={s.wert} format={s.format} className="price block text-5xl sm:text-6xl lg:text-7xl" />
            <p className="mt-3 font-semibold text-white/80">{s.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ---------- Händler-Teaser ---------- */
function HaendlerTeaser() {
  return (
    <section className="bg-ink-950 py-24 sm:py-36">
      <div className="container-x">
        <div className="relative grid overflow-hidden rounded-xl3 bg-ink-850 ring-1 ring-white/8 lg:grid-cols-2">
          <div className="relative z-10 p-8 sm:p-14">
            <span className="eyebrow text-brand-400"><span className="h-px w-6 bg-current" />Für Autohändler</span>
            <WordReveal as="h2" text={'Mehr Ankäufe.\nWeniger Suche.'} className="h-section mt-4 text-5xl text-white sm:text-6xl" />
            <p className="mt-6 max-w-md text-white/60">Erhalte geprüfte Verkaufsanfragen aus deinem Einzugsgebiet direkt ins Händlerportal. Mit Pipeline, Terminen und transparenter Abrechnung.</p>
            <div className="mt-8 grid max-w-md grid-cols-3 gap-4">
              {[['Leads', 'inklusive'], ['ab', `${euro(49)}/Monat`], ['Provision', 'nur bei Erfolg']].map(([a, b]) => (
                <div key={a} className="rounded-2xl bg-white/[0.04] p-4"><p className="text-xs text-white/50">{a}</p><p className="mt-1 font-bold text-white">{b}</p></div>
              ))}
            </div>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button to="/fuer-haendler" groesse="lg" magnetisch iconRechts={<ArrowRight className="size-5" />}>Partner werden</Button>
              <Button to="/portal" groesse="lg" variante="outline-dark">Händlerportal ansehen</Button>
            </div>
          </div>
          <CurtainImage src={asset('img/szenen/cp24-haendler.jpg')} alt="Autohaus in der Abenddämmerung" className="min-h-[360px]" curtainClass="bg-ink-850"
            fallback={<div className="size-full bg-[radial-gradient(circle_at_60%_40%,#1f55e0_0%,#11141a_70%)]" />} />
        </div>
      </div>
    </section>
  )
}

/* ---------- Stimmen ---------- */
const STIMMEN = [
  { name: 'Julia M., München', text: 'Montag angefragt, Dienstag abgeholt, Geld war sofort da. So entspannt habe ich noch nie ein Auto verkauft.' },
  { name: 'Tobias K., Dachau', text: 'Das Angebot lag über dem, was mir zwei Händler vor Ort geboten haben. Abholung hat perfekt geklappt.' },
  { name: 'Autohaus Isartal', text: 'Die Leads sind sauber vorqualifiziert, mit Fotos und Preisspanne. Wir haben im ersten Monat elf Fahrzeuge angekauft.' },
  { name: 'Sabine W., Freising', text: 'Ich habe selbst inseriert, der KI-Assistent hat die Beschreibung in Sekunden geschrieben. Nach neun Tagen verkauft.' },
  { name: 'Ali D., Germering', text: 'Ehrliche Bewertung, keine Spielchen bei der Übergabe. Gerne wieder.' },
]
function Stimmen() {
  return (
    <section className="overflow-hidden bg-ink-900 py-24 sm:py-32">
      <div className="container-x"><Abschnitt dunkel eyebrow="Stimmen" titel={<WordReveal as="span" text="Was Kunden sagen." />} /></div>
      <Marquee dauer={60} className="mt-14">
        {STIMMEN.map((s) => (
          <figure key={s.name} className="card-dark mx-2.5 w-[340px] shrink-0 p-7 sm:w-[420px]">
            <div className="flex">{[0, 1, 2, 3, 4].map((i) => <Star key={i} className="size-4 fill-signal-500 text-signal-500" />)}</div>
            <blockquote className="mt-4 text-lg leading-relaxed text-white/85">„{s.text}“</blockquote>
            <figcaption className="mt-5 text-sm font-bold text-white/50">{s.name}</figcaption>
          </figure>
        ))}
      </Marquee>
    </section>
  )
}

/* ---------- FAQ ---------- */
const FAQ = [
  ['Was kostet der Verkauf über CarPark24?', 'Für dich als Verkäufer nichts. Bewertung, Angebot, Abholung und Abmeldung sind kostenlos. Wir verdienen über unseren eigenen Handel und über Gebühren, die Partnerhändler zahlen.'],
  ['Wie verbindlich ist die Preisspanne?', 'Die Spanne ist eine Einschätzung auf Basis deiner Angaben. Verbindlich ist das Angebot nach der Besichtigung. Stimmt alles wie beschrieben, liegt es in der Regel innerhalb der Spanne.'],
  ['Muss ich das Angebot annehmen?', 'Nein. Du entscheidest frei und ohne Kosten. Das Angebot gilt einige Tage, damit du in Ruhe vergleichen kannst.'],
  ['Wie läuft die Bezahlung?', 'Per Echtzeitüberweisung bei Übergabe. Erst wenn das Geld auf deinem Konto ist, gibst du Schlüssel und Papiere ab.'],
  ['Kauft ihr auch Autos mit Mängeln?', 'Ja. Gib die Mängel einfach im Formular an. Für Fahrzeuge mit Schäden haben wir spezialisierte Partner im Netzwerk.'],
]
function Faq() {
  const [offen, setOffen] = useState<number | null>(0)
  return (
    <section className="bg-ink-950 py-24 sm:py-36">
      <div className="container-x grid gap-14 lg:grid-cols-[1fr_1.4fr]">
        <Abschnitt dunkel eyebrow="Häufige Fragen" titel={<WordReveal as="span" text={'Gut zu\nwissen.'} />} />
        <div className="divide-y divide-white/10 border-y border-white/10">
          {FAQ.map(([f, a], i) => (
            <div key={f}>
              <button className="flex w-full items-center justify-between gap-6 py-6 text-left" onClick={() => setOffen(offen === i ? null : i)}>
                <span className="h-card text-xl text-white sm:text-2xl">{f}</span>
                <motion.span animate={{ rotate: offen === i ? 45 : 0 }} className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/8 text-white"><Plus className="size-5" /></motion.span>
              </button>
              <AnimatePresence initial={false}>
                {offen === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                    <p className="max-w-2xl pb-7 text-lg text-white/60">{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function Startseite() {
  return (
    <>
      <Hero />
      <MarkenLeiste />
      <DreiWege />
      <Ablauf />
      <div className="bg-ink-950 text-white"><ScrollText zeileA="Verkaufen · Kaufen · Vermitteln ·" zeileB="Ankauf · Börse · Netzwerk ·" /></div>
      <NeuImPark />
      <Zahlen />
      <HaendlerTeaser />
      <Stimmen />
      <Faq />
    </>
  )
}
