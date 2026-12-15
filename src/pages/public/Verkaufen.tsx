/* W2: Auto verkaufen (Ankauf-Funnel). Spezifikation: planung/BAUPLAN.md, Abschnitt W2. */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft, ArrowRight, Check, Camera, ImagePlus, X, Zap, Handshake, Megaphone, ShieldCheck, Car, CalendarDays, Gauge, Fuel, ChevronUp, Sparkles,
  Sun, Moon, CarFront, Armchair, Wrench, ChevronDown, Pencil,
} from 'lucide-react'
import { cn } from '@/lib/cn'
import { euro, zahl } from '@/lib/format'
import { MARKEN, modelleVon, schaetzePreis } from '@/lib/bewertung'
import type { Kraftstoff, Getriebe, LeadFahrzeug, VerkaufsWunsch } from '@/data/types'
import { Auswahl, Badge, Button, Checkbox, Feld, Kachelwahl, Textfeld } from '@/components/ui'
import { MarkenLogo, MarkenWahl } from '@/components/fahrzeug/Marken'
import { CountUp } from '@/components/motion'
import { lenis } from '@/components/motion/global'
import { erstelleLead } from '@/api'
import { useSession } from '@/store/session'
import { useToast } from '@/store/toast'


/* ---------- Konstanten ---------- */
const JETZT = new Date()
const JAHRE = Array.from({ length: JETZT.getFullYear() - 1989 }, (_, i) => String(JETZT.getFullYear() - i))
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
const KRAFTSTOFFE: Kraftstoff[] = ['Benzin', 'Diesel', 'Elektro', 'Hybrid (Benzin)', 'Plug-in-Hybrid', 'Autogas']
const GETRIEBE: Getriebe[] = ['Schaltgetriebe', 'Automatik']
const FARBEN = ['Schwarz', 'Weiß', 'Grau', 'Silber', 'Blau', 'Rot', 'Grün', 'Braun', 'Gelb oder Orange', 'Sonstige']
const AUSSTATTUNG = ['Klimaautomatik', 'Navigation', 'Lederausstattung', 'Panoramadach', 'Standheizung', 'Anhängerkupplung', 'LED-Scheinwerfer', 'Sitzheizung', 'Rückfahrkamera', 'Head-up-Display', 'Adaptiver Tempomat', 'Keyless Go', 'Apple CarPlay und Android Auto', 'Sportpaket', 'Allradantrieb']
const MAX_FOTOS = 15

const SCHRITTE = [
  { titel: 'Marke und Modell', kurz: 'Modell' },
  { titel: 'Alter und Kilometer', kurz: 'Alter' },
  { titel: 'Zustand und Wunsch', kurz: 'Zustand' },
  { titel: 'Kontakt', kurz: 'Kontakt' },
]

const PERSPEKTIVEN = [
  { icon: CarFront, text: 'Front schräg' },
  { icon: Car, text: 'Seite komplett' },
  { icon: CarFront, text: 'Heck schräg' },
  { icon: Armchair, text: 'Innenraum' },
  { icon: Gauge, text: 'Tacho mit km' },
  { icon: Wrench, text: 'Schäden nah' },
]

/* ---------- Formularzustand ---------- */
interface Form {
  marke: string; modell: string; variante: string; monat: string; jahr: string; km: string
  kraftstoff: Kraftstoff | ''; getriebe: Getriebe | ''; ps: string; farbe: string
  zustand: LeadFahrzeug['zustand'] | undefined
  unfallfrei: 'ja' | 'nein' | undefined; scheckheft: 'ja' | 'nein' | undefined
  vorbesitzer: string; hu: string; maengel: string; ausstattung: string[]
  wunsch: VerkaufsWunsch | undefined; preis: string
  name: string; email: string; telefon: string; plz: string; ort: string; termin: string; datenschutz: boolean
}
type Fehler = Partial<Record<keyof Form, string>>
interface Foto { id: string; url: string; name: string }

const LEER: Form = {
  marke: '', modell: '', variante: '', monat: '', jahr: '', km: '', kraftstoff: '', getriebe: '', ps: '', farbe: '',
  zustand: undefined, unfallfrei: undefined, scheckheft: undefined, vorbesitzer: '1', hu: '', maengel: '', ausstattung: [],
  wunsch: undefined, preis: '', name: '', email: '', telefon: '', plz: '', ort: '', termin: '', datenschutz: false,
}

function useVerzoegert<T>(wert: T, ms = 450) {
  const [v, setV] = useState(wert)
  useEffect(() => {
    const t = setTimeout(() => setV(wert), ms)
    return () => clearTimeout(t)
  }, [wert, ms])
  return v
}

/** Nächste drei Werktage ab morgen */
function naechsteWerktage() {
  const liste: { key: string; kurz: string; lang: string }[] = []
  const d = new Date()
  while (liste.length < 3) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() === 0 || d.getDay() === 6) continue
    liste.push({
      key: d.toISOString().slice(0, 10),
      kurz: d.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' }),
      lang: d.toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' }),
    })
  }
  return liste
}

/* ---------- Validierung je Schritt ---------- */
function pruefe(schritt: number, f: Form): Fehler {
  const e: Fehler = {}
  if (schritt === 0) {
    if (!f.marke) e.marke = 'Bitte Marke wählen'
    if (!f.modell) e.modell = 'Bitte Modell wählen'
  }
  if (schritt === 1) {
    if (!f.jahr) e.jahr = 'Bitte Baujahr wählen'
    if (!f.km || Number(f.km) < 0) e.km = 'Bitte Kilometerstand eintragen'
    else if (Number(f.km) > 999999) e.km = 'Bitte prüfen'
    if (!f.kraftstoff) e.kraftstoff = 'Bitte wählen'
    if (!f.getriebe) e.getriebe = 'Bitte wählen'
  }
  if (schritt === 2) {
    if (!f.zustand) e.zustand = 'Bitte Zustand wählen'
    if (!f.unfallfrei) e.unfallfrei = 'Bitte angeben'
    if (!f.scheckheft) e.scheckheft = 'Bitte angeben'
    if (!f.wunsch) e.wunsch = 'Bitte eine Option wählen'
  }
  if (schritt === 3 && f.wunsch !== 'inserat') {
    if (f.name.trim().length < 3) e.name = 'Bitte Vor- und Nachname'
    if (!/^\S+@\S+\.\S{2,}$/.test(f.email)) e.email = 'Bitte gültige E-Mail'
    if (f.telefon.replace(/\D/g, '').length < 6) e.telefon = 'Bitte Telefonnummer'
    if (!/^\d{5}$/.test(f.plz)) e.plz = '5 Ziffern'
    if (!f.ort.trim()) e.ort = 'Pflichtfeld'
    if (!f.datenschutz) e.datenschutz = 'Bitte zustimmen'
  }
  return e
}

/* ---------- Seite ---------- */
export default function Verkaufen() {
  const [sp] = useSearchParams()
  const nav = useNavigate()
  const toast = useToast()
  const s = useSession()
  const kopfRef = useRef<HTMLDivElement>(null)

  const [f, setF] = useState<Form>(() => {
    const marke = sp.get('marke') ?? ''
    const modell = sp.get('modell') ?? ''
    const w = sp.get('wunsch')
    return {
      ...LEER,
      marke: MARKEN.includes(marke) ? marke : '',
      modell: modelleVon(marke).includes(modell) ? modell : '',
      jahr: JAHRE.includes(sp.get('jahr') ?? '') ? sp.get('jahr')! : '',
      monat: '',
      km: /^\d+$/.test(sp.get('km') ?? '') ? sp.get('km')! : '',
      wunsch: w === 'sofortverkauf' || w === 'vermittlung' || w === 'inserat' ? w : undefined,
    }
  })
  /* Aus dem Konfigurator mit Marke und Modell: direkt bei Alter und Kilometer starten */
  const start = MARKEN.includes(sp.get('marke') ?? '') && modelleVon(sp.get('marke') ?? '').includes(sp.get('modell') ?? '') ? 1 : 0
  const [schritt, setSchritt] = useState(start)
  const [maxSchritt, setMaxSchritt] = useState(start)
  const [richtung, setRichtung] = useState(1)
  const [fehler, setFehler] = useState<Fehler>({})
  const [fotos, setFotos] = useState<Foto[]>([])
  const [sendet, setSendet] = useState(false)
  const [sheet, setSheet] = useState(false)

  /* Eingeloggte Verkäufer: Kontaktdaten vorbelegen */
  useEffect(() => {
    const n = s.nutzer
    if (n && s.rolle === 'privat') setF((x) => (x.email ? x : { ...x, name: `${n.vorname} ${n.nachname}`, email: n.email, telefon: n.telefon, plz: n.plz, ort: n.ort }))
  }, [s.nutzer, s.rolle])

  /* Foto-URLs beim Verlassen freigeben */
  const fotosRef = useRef(fotos)
  fotosRef.current = fotos
  useEffect(() => () => fotosRef.current.forEach((p) => URL.revokeObjectURL(p.url)), [])

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setF((x) => ({ ...x, [k]: v }))
    if (fehler[k]) setFehler((e) => ({ ...e, [k]: undefined }))
  }

  /* Live-Schätzung */
  const eingabe = useMemo(() => {
    if (!f.marke || !f.modell || !f.jahr) return null
    return {
      marke: f.marke, modell: f.modell, erstzulassung: `${f.jahr}-${String(f.monat || 6).padStart(2, '0')}`,
      kilometer: Number(f.km) || 0, zustand: f.zustand ?? 'gut', unfallfrei: f.unfallfrei !== 'nein', scheckheft: f.scheckheft === 'ja',
    }
  }, [f.marke, f.modell, f.jahr, f.monat, f.km, f.zustand, f.unfallfrei, f.scheckheft])
  const verzoegert = useVerzoegert(eingabe)
  const schaetzung = useMemo(() => (verzoegert ? schaetzePreis(verzoegert) : null), [verzoegert])

  const springeNachOben = () => {
    const el = kopfRef.current
    if (!el) return
    const l = lenis()
    if (l) l.scrollTo(el, { offset: -110 })
    else el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const gehe = (ziel: number) => {
    setRichtung(ziel > schritt ? 1 : -1)
    setSchritt(ziel)
    setMaxSchritt((m) => Math.max(m, ziel))
    setFehler({})
    springeNachOben()
  }

  const weiter = async () => {
    const e = pruefe(schritt, f)
    if (Object.keys(e).length) {
      setFehler(e)
      toast('Bitte die markierten Felder ausfüllen', 'fehler')
      return
    }
    if (schritt < SCHRITTE.length - 1) return gehe(schritt + 1)

    /* Absenden */
    const fahrzeug: LeadFahrzeug = {
      marke: f.marke, modell: f.modell, variante: f.variante || undefined,
      erstzulassung: `${f.jahr}-${String(f.monat || 6).padStart(2, '0')}`, kilometer: Number(f.km),
      kraftstoff: f.kraftstoff as Kraftstoff, getriebe: f.getriebe as Getriebe,
      leistungKw: f.ps ? Math.round(Number(f.ps) / 1.35962) : undefined, farbe: f.farbe || undefined,
      vorbesitzer: Number(f.vorbesitzer), unfallfrei: f.unfallfrei === 'ja', scheckheft: f.scheckheft === 'ja',
      hu: f.hu || `${JETZT.getFullYear() + 1}-${String(JETZT.getMonth() + 1).padStart(2, '0')}`,
      zustand: f.zustand!, maengel: f.maengel || undefined, ausstattung: f.ausstattung,
      bilder: [], // In der Vorschau gibt es keinen Server, Fotos bleiben im Browser
    }
    if (f.wunsch === 'inserat') {
      try { sessionStorage.setItem('cp24-inserat-entwurf', JSON.stringify({ ...fahrzeug, preis: f.preis, fotoAnzahl: fotos.length })) } catch { /* ignorieren */ }
      toast('Daten übernommen, weiter zum Inserat')
      nav('/inserieren?von=ankauf')
      return
    }
    setSendet(true)
    try {
      const lead = await erstelleLead({
        verkaeufer: { nutzerId: s.rolle === 'privat' ? s.nutzerId : undefined, name: f.name.trim(), email: f.email.trim(), telefon: f.telefon.trim(), plz: f.plz, ort: f.ort.trim() },
        fahrzeug, wunsch: f.wunsch!, preisvorstellung: f.preis ? Number(f.preis) : undefined, wunschtermin: f.termin || undefined,
      })
      nav(`/verkaufen/danke/${lead.id}`)
    } catch {
      toast('Das hat leider nicht geklappt. Bitte versuche es noch einmal.', 'fehler')
      setSendet(false)
    }
  }

  const addFotos = (liste: FileList | File[]) => {
    const neu = Array.from(liste).filter((d) => d.type.startsWith('image/'))
    if (!neu.length) return toast('Bitte nur Bilddateien hochladen', 'fehler')
    const platz = MAX_FOTOS - fotos.length
    if (neu.length > platz) toast(`Maximal ${MAX_FOTOS} Fotos, der Rest wurde ignoriert`, 'info')
    setFotos((alt) => [...alt, ...neu.slice(0, platz).map((d) => ({ id: `${d.name}-${d.size}-${Math.random()}`, url: URL.createObjectURL(d), name: d.name }))])
  }
  const entferne = (id: string) =>
    setFotos((alt) => {
      const p = alt.find((x) => x.id === id)
      if (p) URL.revokeObjectURL(p.url)
      return alt.filter((x) => x.id !== id)
    })

  const letzter = schritt === SCHRITTE.length - 1
  const fortschritt = ((schritt + (letzter && sendet ? 1 : 0.5)) / SCHRITTE.length) * 100

  /* Modell gewählt: kurz zeigen, dann automatisch weiter */
  const waehleModell = (m: string) => {
    set('modell', m)
    setTimeout(() => gehe(1), 280)
  }

  return (
    <div className="bg-ink-950 pb-44 text-white lg:pb-24">
      {/* Kompakter Kopf */}
      <section className="relative overflow-hidden pt-24 pb-6 sm:pt-28">
        <div className="absolute -top-40 -right-40 size-[520px] rounded-full bg-brand-500/20 blur-[120px]" />
        <div className="container-x relative">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="eyebrow text-brand-400"><span className="h-px w-6 bg-current" />Auto verkaufen</span>
              <h1 className="h-display mt-2 text-[1.8rem] leading-tight sm:text-4xl">Dein Angebot in 4 kurzen Schritten</h1>
            </div>
            <div className="hidden flex-wrap gap-2 text-sm font-semibold text-white/75 md:flex">
              {['Dauert etwa 2 Minuten', 'Kostenlos', 'Abholung gratis'].map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3.5 py-1.5"><Check className="size-4 text-success-500" />{t}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Funnel */}
      <section className="container-x" ref={kopfRef}>
        {/* Schrittanzeige */}
        <ol className="relative mb-6 grid grid-cols-4 gap-2">
          <div className="absolute top-[17px] right-[12.5%] left-[12.5%] h-0.5 bg-white/10" />
          <motion.div className="absolute top-[17px] left-[12.5%] h-0.5 bg-brand-500" animate={{ width: `${(schritt / (SCHRITTE.length - 1)) * 75}%` }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} />
          {SCHRITTE.map((st, i) => {
            const fertig = i < schritt
            const aktiv = i === schritt
            return (
              <li key={st.titel} className="relative flex flex-col items-center text-center">
                <button disabled={i > maxSchritt} onClick={() => gehe(i)} className="flex flex-col items-center gap-1.5 disabled:cursor-default" aria-current={aktiv ? 'step' : undefined}>
                  <span className={cn('flex size-9 items-center justify-center rounded-full text-sm font-extrabold transition duration-500', fertig ? 'bg-brand-500 text-white' : aktiv ? 'bg-white text-ink-900 ring-4 ring-brand-500/40' : 'bg-ink-800 text-white/45 ring-1 ring-white/10')}>
                    {fertig ? <Check className="size-4" strokeWidth={3} /> : i + 1}
                  </span>
                  <span className={cn('text-[0.7rem] font-bold sm:text-xs', aktiv || fertig ? 'text-white' : 'text-white/40')}><span className="sm:hidden">{st.kurz}</span><span className="hidden sm:inline">{st.titel}</span></span>
                </button>
              </li>
            )
          })}
        </ol>
        <div className="sr-only" role="progressbar" aria-valuenow={Math.round(fortschritt)} aria-valuemin={0} aria-valuemax={100} />

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0">
            <div className="card-dark overflow-hidden p-5 sm:p-8">
              <AnimatePresence mode="wait" custom={richtung}>
                <motion.div
                  key={schritt}
                  custom={richtung}
                  initial={{ opacity: 0, x: richtung * 50, filter: 'blur(8px)' }}
                  animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, x: richtung * -50, filter: 'blur(8px)' }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                >
                  {schritt === 0 && <SchrittModell f={f} set={set} fehler={fehler} onModell={waehleModell} />}
                  {schritt === 1 && <SchrittAlter f={f} set={set} fehler={fehler} />}
                  {schritt === 2 && <SchrittZustand f={f} set={set} fehler={fehler} fotos={fotos} onAdd={addFotos} onRemove={entferne} schaetzung={schaetzung} />}
                  {schritt === 3 && <SchrittKontakt f={f} set={set} fehler={fehler} />}
                </motion.div>
              </AnimatePresence>

              <div className="mt-8 flex items-center justify-between gap-3 border-t border-white/8 pt-6">
                <Button variante="ghost" icon={<ArrowLeft className="size-4" />} onClick={() => gehe(schritt - 1)} className={cn('text-white', schritt === 0 && 'invisible')}>Zurück</Button>
                <Button magnetisch groesse="lg" iconRechts={letzter ? <Sparkles className="size-5" /> : <ArrowRight className="size-5" />} laedt={sendet} onClick={() => weiter()}>
                  {letzter ? (f.wunsch === 'inserat' ? 'Weiter zum Inserat' : 'Angebot anfordern') : 'Weiter'}
                </Button>
              </div>
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs text-white/45"><ShieldCheck className="size-4 shrink-0" />Deine Daten werden nur an passende Händler weitergegeben und nie verkauft.</p>
          </div>

          {/* Zusammenfassung (Desktop) */}
          <aside className="hidden self-start lg:sticky lg:top-28 lg:block">
            <Zusammenfassung f={f} schaetzung={schaetzung} fotoAnzahl={fotos.length} onBearbeiten={() => gehe(0)} />
          </aside>
        </div>
      </section>

      {/* Zusammenfassung mobil: einklappbare Leiste */}
      <div className="fixed inset-x-3 bottom-[5.5rem] z-[65] lg:hidden">
        <AnimatePresence>
          {sheet && (
            <motion.div initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20 }} className="mb-2 max-h-[60vh] overflow-y-auto rounded-3xl shadow-2xl">
              <Zusammenfassung f={f} schaetzung={schaetzung} fotoAnzahl={fotos.length} onBearbeiten={() => { setSheet(false); gehe(0) }} />
            </motion.div>
          )}
        </AnimatePresence>
        <button onClick={() => setSheet((v) => !v)} className="flex w-full items-center gap-3 rounded-2xl bg-brand-600 px-4 py-3 text-left shadow-2xl ring-1 ring-white/15">
          {f.marke && <MarkenLogo marke={f.marke} className="size-10 rounded-xl p-1" />}
          <span className="min-w-0 flex-1">
            <span className="block text-[0.68rem] font-bold tracking-wider text-white/70 uppercase">{f.modell ? `${f.marke} ${f.modell}` : 'Deine Schätzung'}</span>
            <span className="price block text-lg leading-tight">{schaetzung ? `${euro(schaetzung.min)} bis ${euro(schaetzung.max)}` : 'Modell wählen'}</span>
          </span>
          <ChevronUp className={cn('size-5 shrink-0 transition', sheet && 'rotate-180')} />
        </button>
      </div>
    </div>
  )
}

/* ---------- Zusammenfassung ---------- */
function Zusammenfassung({ f, schaetzung, fotoAnzahl, onBearbeiten }: { f: Form; schaetzung: { min: number; max: number } | null; fotoAnzahl: number; onBearbeiten?: () => void }) {
  const titel = f.marke ? `${f.marke} ${f.modell}`.trim() : 'Dein Fahrzeug'
  const zeilen: { icon: ReactNode; text: string }[] = []
  if (f.jahr) zeilen.push({ icon: <CalendarDays className="size-4" />, text: `Baujahr ${f.jahr}` })
  if (f.km) zeilen.push({ icon: <Gauge className="size-4" />, text: `${zahl(Number(f.km))} km` })
  if (f.kraftstoff) zeilen.push({ icon: <Fuel className="size-4" />, text: `${f.kraftstoff}${f.getriebe ? ', ' + f.getriebe : ''}` })
  if (f.zustand) zeilen.push({ icon: <Sparkles className="size-4" />, text: `Zustand: ${f.zustand}` })
  if (fotoAnzahl) zeilen.push({ icon: <Camera className="size-4" />, text: `${fotoAnzahl} ${fotoAnzahl === 1 ? 'Foto' : 'Fotos'}` })
  return (
    <div className="overflow-hidden rounded-xl3 bg-gradient-to-b from-brand-600 to-brand-700 p-6 text-white shadow-[0_30px_60px_-30px_rgb(47_107_255/0.6)]">
      <p className="text-[0.7rem] font-bold tracking-[0.2em] text-white/70 uppercase">Live-Schätzung</p>
      <div className="mt-3 flex items-center gap-3">
        {f.marke && <MarkenLogo marke={f.marke} className="size-12" />}
        <h3 className="h-card min-w-0 flex-1 text-2xl">{titel}{f.variante && <span className="font-medium text-white/70"> {f.variante}</span>}</h3>
        {f.marke && onBearbeiten && <button onClick={onBearbeiten} aria-label="Fahrzeug ändern" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"><Pencil className="size-4" /></button>}
      </div>
      <div className="mt-5 rounded-2xl bg-white/12 p-4">
        {schaetzung ? (
          <>
            <p className="text-xs font-semibold text-white/70">Dein Auto ist ungefähr wert</p>
            <p className="price mt-1 text-[1.65rem] leading-tight sm:text-3xl">
              <CountUp wert={schaetzung.min} format={(v) => euro(Math.round(v / 100) * 100)} /> <span className="text-white/60">bis</span><br />
              <CountUp wert={schaetzung.max} format={(v) => euro(Math.round(v / 100) * 100)} />
            </p>
          </>
        ) : (
          <p className="text-sm text-white/80">Wähle Marke und Modell, dann siehst du sofort eine Preisspanne.</p>
        )}
      </div>
      {zeilen.length > 0 && (
        <ul className="mt-5 space-y-2.5 text-sm text-white/90">
          {zeilen.map((z) => <li key={z.text} className="flex items-center gap-2.5"><span className="text-white/60">{z.icon}</span>{z.text}</li>)}
        </ul>
      )}
      {f.wunsch && (
        <div className="mt-5"><Badge ton="dark">{f.wunsch === 'sofortverkauf' ? 'Sofortverkauf' : f.wunsch === 'vermittlung' ? 'Vermittlung' : 'Selbst inserieren'}</Badge></div>
      )}
      <p className="mt-5 border-t border-white/15 pt-4 text-xs leading-relaxed text-white/65">Unverbindliche Beispielrechnung. Das echte Angebot macht der Händler nach Sichtung deines Fahrzeugs.</p>
    </div>
  )
}

/* ---------- Gemeinsame Hilfen ---------- */
function Kopf({ titel, text }: { titel: string; text: string }) {
  return (
    <div className="mb-7">
      <h2 className="h-section text-3xl sm:text-4xl">{titel}</h2>
      <p className="mt-2 text-white/60">{text}</p>
    </div>
  )
}
interface SchrittProps { f: Form; set: <K extends keyof Form>(k: K, v: Form[K]) => void; fehler: Fehler }

function JaNein({ label, wert, onChange, fehler }: { label: string; wert: 'ja' | 'nein' | undefined; onChange: (v: 'ja' | 'nein') => void; fehler?: string }) {
  return (
    <div>
      <span className="label text-white/80">{label}</span>
      <div className="grid grid-cols-2 gap-2">
        {(['ja', 'nein'] as const).map((o) => (
          <button key={o} type="button" onClick={() => onChange(o)} className={cn('rounded-2xl border px-4 py-3 font-bold capitalize transition', wert === o ? 'border-brand-500 bg-brand-500/15' : 'border-white/10 bg-white/[0.03] hover:border-white/30', fehler && !wert && 'border-danger-500')}>{o}</button>
        ))}
      </div>
      {fehler && <span className="mt-1 block text-xs text-danger-500">{fehler}</span>}
    </div>
  )
}

/* ---------- Auswahl-Chips ---------- */
function Chips<T extends string>({ optionen, wert, onChange, fehler, spalten = 'grid-cols-2 sm:grid-cols-3' }: { optionen: { wert: T; label: ReactNode }[]; wert: T | '' | undefined; onChange: (v: T) => void; fehler?: string; spalten?: string }) {
  return (
    <>
      <div className={cn('grid gap-2', spalten)}>
        {optionen.map((o) => (
          <button key={o.wert} type="button" onClick={() => onChange(o.wert)} aria-pressed={wert === o.wert}
            className={cn('rounded-2xl border px-3 py-3 text-sm font-bold transition', wert === o.wert ? 'border-brand-400 bg-brand-500/20 text-white' : 'border-white/10 bg-white/[0.03] text-white/80 hover:border-white/35', fehler && !wert && 'border-danger-500/70')}>
            {o.label}
          </button>
        ))}
      </div>
      {fehler && <span className="mt-1.5 block text-xs text-danger-500">{fehler}</span>}
    </>
  )
}

/* ---------- Schritt 1: Marke und Modell ---------- */
function SchrittModell({ f, set, fehler, onModell }: SchrittProps & { onModell: (m: string) => void }) {
  const modellRef = useRef<HTMLDivElement>(null)
  const waehleMarke = (m: string) => {
    set('marke', m)
    set('modell', '')
    setTimeout(() => {
      const el = modellRef.current
      if (!el || window.innerWidth >= 1024) return
      const l = lenis()
      if (l) l.scrollTo(el, { offset: -120 })
      else el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 120)
  }
  return (
    <>
      <Kopf titel="Welches Auto verkaufst du?" text="Tippe auf deine Marke. Danach das Modell, und schon siehst du deinen Preis." />
      <MarkenWahl wert={f.marke} onChange={waehleMarke} dunkel />
      {fehler.marke && <span className="mt-2 block text-xs text-danger-500">{fehler.marke}</span>}
      <div ref={modellRef}>
        <AnimatePresence initial={false}>
          {f.marke && (
            <motion.div key={f.marke} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="mt-7 border-t border-white/8 pt-6">
              <p className="mb-3 flex items-center gap-2.5 font-bold"><MarkenLogo dekorativ marke={f.marke} className="size-8 rounded-lg p-1" />Welches {f.marke}-Modell?</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {modelleVon(f.marke).map((m) => (
                  <button key={m} type="button" onClick={() => onModell(m)} aria-pressed={f.modell === m}
                    className={cn('rounded-2xl border px-3 py-3.5 text-sm font-bold transition', f.modell === m ? 'border-brand-400 bg-brand-500 text-white' : 'border-white/10 bg-white/[0.04] hover:-translate-y-0.5 hover:border-white/35')}>
                    {m}
                  </button>
                ))}
              </div>
              {fehler.modell && <span className="mt-2 block text-xs text-danger-500">{fehler.modell}</span>}
              <p className="mt-3 text-xs text-white/45">Modell nicht dabei? Wähle das ähnlichste, der Händler korrigiert es bei der Besichtigung.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}

/* ---------- Schritt 2: Alter und Kilometer ---------- */
const KM_SCHNELL = [30000, 60000, 100000, 150000, 200000]
function SchrittAlter({ f, set, fehler }: SchrittProps) {
  const [aeltere, setAeltere] = useState(Number(f.jahr) > 0 && Number(f.jahr) < JETZT.getFullYear() - 11)
  const neue = JAHRE.slice(0, 12)
  const km = Number(f.km) || 0
  return (
    <>
      <Kopf titel={`Wie alt ist dein ${f.modell || 'Auto'}?`} text="Baujahr und Kilometer bestimmen den Preis am stärksten." />
      <span className="label text-white/80">Baujahr (Erstzulassung)</span>
      <Chips spalten="grid-cols-4 sm:grid-cols-6" wert={aeltere ? '' : f.jahr} onChange={(v) => { setAeltere(false); set('jahr', v) }} fehler={aeltere ? undefined : fehler.jahr}
        optionen={neue.map((j) => ({ wert: j, label: j }))} />
      <button type="button" onClick={() => setAeltere((v) => !v)} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-brand-300">Älter als {neue[neue.length - 1]}<ChevronDown className={cn('size-3.5 transition', aeltere && 'rotate-180')} /></button>
      {aeltere && (
        <div className="mt-2 max-w-xs">
          <Auswahl dunkel aria-label="Älteres Baujahr" value={f.jahr} fehler={fehler.jahr} onChange={(e) => set('jahr', e.target.value)}>
            <option value="">Baujahr wählen</option>
            {JAHRE.slice(12).map((j) => <option key={j}>{j}</option>)}
          </Auswahl>
        </div>
      )}

      <div className="mt-7">
        <div className="flex items-end justify-between gap-3">
          <span className="label mb-0 text-white/80">Kilometerstand</span>
          <label className="flex items-baseline gap-1.5 rounded-xl bg-white/[0.06] px-3 py-1.5 focus-within:ring-2 focus-within:ring-brand-500">
            <input inputMode="numeric" aria-label="Kilometerstand genau" value={f.km ? zahl(Number(f.km)) : ''} placeholder="0" onChange={(e) => set('km', e.target.value.replace(/\D/g, '').slice(0, 7))} className="price w-28 bg-transparent text-right text-xl outline-none" />
            <span className="text-sm font-bold text-white/60">km</span>
          </label>
        </div>
        <input type="range" min={0} max={300000} step={1000} value={Math.min(km, 300000)} onChange={(e) => set('km', e.target.value)} aria-label="Kilometerstand"
          className="regler mt-4" style={{ ['--wert' as string]: `${(Math.min(km, 300000) / 300000) * 100}%` }} />
        <div className="mt-3 flex flex-wrap gap-1.5">
          {KM_SCHNELL.map((k) => (
            <button key={k} type="button" onClick={() => set('km', String(k))} className={cn('rounded-full px-3 py-1.5 text-xs font-bold transition', km === k ? 'bg-brand-500 text-white' : 'bg-white/8 text-white/70 hover:bg-white/15')}>{zahl(k)} km</button>
          ))}
        </div>
        {fehler.km && <span className="mt-1.5 block text-xs text-danger-500">{fehler.km}</span>}
      </div>

      <div className="mt-7 grid gap-6 sm:grid-cols-[1.6fr_1fr]">
        <div>
          <span className="label text-white/80">Kraftstoff</span>
          <Chips wert={f.kraftstoff} onChange={(v) => set('kraftstoff', v)} fehler={fehler.kraftstoff} optionen={KRAFTSTOFFE.map((k) => ({ wert: k, label: k }))} />
        </div>
        <div>
          <span className="label text-white/80">Getriebe</span>
          <Chips spalten="grid-cols-2 sm:grid-cols-1" wert={f.getriebe} onChange={(v) => set('getriebe', v)} fehler={fehler.getriebe} optionen={GETRIEBE.map((k) => ({ wert: k, label: k }))} />
        </div>
      </div>

    </>
  )
}

/* ---------- Schritt 3: Zustand, Wunsch, optionale Details ---------- */
function SchrittZustand({ f, set, fehler, fotos, onAdd, onRemove, schaetzung }: SchrittProps & { fotos: Foto[]; onAdd: (l: FileList | File[]) => void; onRemove: (id: string) => void; schaetzung: { min: number; max: number } | null }) {
  const [mehr, setMehr] = useState(false)
  const toggle = (a: string) => set('ausstattung', f.ausstattung.includes(a) ? f.ausstattung.filter((x) => x !== a) : [...f.ausstattung, a])
  return (
    <>
      <Kopf titel="Fast fertig: Zustand und Wunsch" text="Ehrliche Angaben verhindern Abzüge bei der Besichtigung." />
      <Kachelwahl dunkel spalten={4} wert={f.zustand} onChange={(v) => set('zustand', v)} optionen={[
        { wert: 'sehr gut', titel: 'Sehr gut', text: 'Wie neu', icon: <Sparkles className="size-5" /> },
        { wert: 'gut', titel: 'Gut', text: 'Kleine Spuren', icon: <Sun className="size-5" /> },
        { wert: 'gebraucht', titel: 'Gebraucht', text: 'Deutliche Spuren', icon: <Moon className="size-5" /> },
        { wert: 'reparaturbedürftig', titel: 'Reparatur', text: 'Mängel vorhanden', icon: <Wrench className="size-5" /> },
      ]} />
      {fehler.zustand && <span className="mt-2 block text-xs text-danger-500">{fehler.zustand}</span>}

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <JaNein label="Unfallfrei?" wert={f.unfallfrei} onChange={(v) => set('unfallfrei', v)} fehler={fehler.unfallfrei} />
        <JaNein label="Scheckheftgepflegt?" wert={f.scheckheft} onChange={(v) => set('scheckheft', v)} fehler={fehler.scheckheft} />
      </div>

      <div className="mt-7">
        <span className="label text-white/80">Wie möchtest du verkaufen?</span>
        <Kachelwahl dunkel spalten={3} wert={f.wunsch} onChange={(v) => set('wunsch', v)} optionen={[
          { wert: 'sofortverkauf', titel: 'Sofort verkaufen', text: 'Wir kaufen selbst, Geld per Echtzeitüberweisung.', icon: <Zap className="size-5" /> },
          { wert: 'vermittlung', titel: 'Vermitteln lassen', text: 'Händler aus dem Netzwerk bieten, du wählst.', icon: <Handshake className="size-5" /> },
          { wert: 'inserat', titel: 'Selbst inserieren', text: 'Kostenlos in der Börse an Käufer verkaufen.', icon: <Megaphone className="size-5" /> },
        ]} />
        {fehler.wunsch && <span className="mt-2 block text-xs text-danger-500">{fehler.wunsch}</span>}
        {f.wunsch === 'inserat' && <p className="mt-3 rounded-2xl bg-info-500/15 p-4 text-sm text-white/85">Wir nehmen alle Angaben mit ins Inserat, du musst nichts doppelt eingeben.</p>}
      </div>

      {/* Optionale Details eingeklappt */}
      <div className="mt-7 rounded-2xl border border-white/10">
        <button type="button" onClick={() => setMehr((v) => !v)} aria-expanded={mehr} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left">
          <span><span className="block font-bold">Fotos und weitere Details</span><span className="text-sm text-white/55">Optional, bringt aber oft ein höheres Angebot</span></span>
          <ChevronDown className={cn('size-5 shrink-0 transition', mehr && 'rotate-180')} />
        </button>
        <AnimatePresence initial={false}>
          {mehr && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="space-y-6 border-t border-white/8 p-5">
                <Fotos fotos={fotos} onAdd={onAdd} onRemove={onRemove} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2"><Feld dunkel label="Variante oder Ausstattungslinie" placeholder="z. B. 2.0 TDI S line" value={f.variante} onChange={(e) => set('variante', e.target.value)} /></div>
                  <Feld dunkel label="Leistung in PS" type="number" inputMode="numeric" min={0} placeholder="z. B. 150" value={f.ps} onChange={(e) => set('ps', e.target.value)} />
                  <Auswahl dunkel label="Farbe" value={f.farbe} onChange={(e) => set('farbe', e.target.value)}>
                    <option value="">Bitte wählen</option>
                    {FARBEN.map((k) => <option key={k}>{k}</option>)}
                  </Auswahl>
                  <Auswahl dunkel label="Anzahl Vorbesitzer" value={f.vorbesitzer} onChange={(e) => set('vorbesitzer', e.target.value)}>
                    {['1', '2', '3', '4'].map((n) => <option key={n} value={n}>{n === '4' ? '4 oder mehr' : n}</option>)}
                  </Auswahl>
                  <Feld dunkel label="HU gültig bis" type="month" value={f.hu} onChange={(e) => set('hu', e.target.value)} />
                  <Feld dunkel label="Deine Preisvorstellung in Euro" type="number" inputMode="numeric" min={0} placeholder={schaetzung ? `Schätzung: ${euro(schaetzung.min)} bis ${euro(schaetzung.max)}` : 'z. B. 15000'} value={f.preis} onChange={(e) => set('preis', e.target.value)} />
                  <Auswahl dunkel label="Erstzulassung Monat" value={f.monat} onChange={(e) => set('monat', e.target.value)}>
                    <option value="">Unbekannt</option>
                    {MONATE.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                  </Auswahl>
                  <div className="sm:col-span-2"><Textfeld dunkel label="Mängel und Besonderheiten" placeholder="z. B. Kratzer an der Stoßstange hinten, Bremsen neu 2025" value={f.maengel} onChange={(e) => set('maengel', e.target.value)} /></div>
                </div>
                <div>
                  <span className="label text-white/80">Ausstattung</span>
                  <div className="flex flex-wrap gap-2">
                    {AUSSTATTUNG.map((a) => {
                      const an = f.ausstattung.includes(a)
                      return (
                        <button key={a} type="button" onClick={() => toggle(a)} className={cn('inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-semibold transition', an ? 'border-brand-500 bg-brand-500/20 text-white' : 'border-white/12 text-white/70 hover:border-white/35')}>
                          {an && <Check className="size-3.5" />}{a}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}

/* ---------- Fotos (optional im Zustandsschritt) ---------- */
function Fotos({ fotos, onAdd, onRemove }: { fotos: Foto[]; onAdd: (l: FileList | File[]) => void; onRemove: (id: string) => void }) {
  const [drag, setDrag] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); onAdd(e.dataTransfer.files) }}
        onClick={() => inputRef.current?.click()}
        className={cn('flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-8 text-center transition', drag ? 'border-brand-400 bg-brand-500/15' : 'border-white/15 bg-white/[0.03] hover:border-white/35')}
      >
        <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-500/20 text-brand-300"><ImagePlus className="size-7" /></span>
        <p className="mt-4 text-lg font-bold">Fotos hierher ziehen oder klicken</p>
        <p className="mt-1 text-sm text-white/55">JPG, PNG oder WebP, bis zu {MAX_FOTOS} Bilder ({fotos.length} ausgewählt)</p>
        <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={(e) => { if (e.target.files) onAdd(e.target.files); e.target.value = '' }} />
      </div>

      {fotos.length > 0 && (
        <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
          <AnimatePresence>
            {fotos.map((p, i) => (
              <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="group relative aspect-square overflow-hidden rounded-2xl bg-ink-800">
                <img src={p.url} alt={p.name} className="size-full object-cover" />
                {i === 0 && <span className="absolute bottom-1.5 left-1.5 rounded-full bg-ink-950/80 px-2 py-0.5 text-[0.65rem] font-bold">Titelbild</span>}
                <button aria-label="Foto entfernen" onClick={(e) => { e.stopPropagation(); onRemove(p.id) }} className="absolute top-1.5 right-1.5 flex size-7 items-center justify-center rounded-full bg-ink-950/80 text-white opacity-100 transition hover:bg-danger-500 sm:opacity-0 sm:group-hover:opacity-100"><X className="size-4" /></button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <div className="mt-5 rounded-2xl bg-white/[0.04] p-5">
        <p className="flex items-center gap-2 text-sm font-bold"><Camera className="size-4 text-brand-300" />Diese Perspektiven helfen am meisten</p>
        <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
          {PERSPEKTIVEN.map((p) => (
            <div key={p.text} className="flex flex-col items-center gap-2 rounded-xl bg-white/[0.04] px-2 py-3 text-center">
              <p.icon className="size-6 text-white/70" strokeWidth={1.5} />
              <span className="text-[0.72rem] leading-tight font-semibold text-white/65">{p.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ---------- Schritt 4: Kontakt und Termin ---------- */
function SchrittKontakt({ f, set, fehler }: SchrittProps) {
  const tage = useMemo(naechsteWerktage, [])
  if (f.wunsch === 'inserat')
    return (
      <>
        <Kopf titel="Fast geschafft" text="Du inserierst selbst. Kontaktdaten und Termine brauchen wir hier nicht." />
        <div className="rounded-2xl bg-white/[0.04] p-6 text-white/80">
          <p className="font-bold text-white">So geht es weiter</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-success-500" />Wir übernehmen alle Fahrzeugangaben in dein Inserat.</li>
            <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-success-500" />Du ergänzt Preis, Beschreibung und Fotos und veröffentlichst.</li>
            <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-success-500" />Privat inserieren ist kostenlos.</li>
          </ul>
        </div>
      </>
    )
  return (
    <>
      <Kopf titel="Wohin dürfen wir dein Angebot schicken?" text="Ein Händler meldet sich in der Regel innerhalb von zwei Stunden." />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><Feld dunkel label="Vor- und Nachname" autoComplete="name" value={f.name} fehler={fehler.name} onChange={(e) => set('name', e.target.value)} /></div>
        <Feld dunkel label="E-Mail" type="email" autoComplete="email" value={f.email} fehler={fehler.email} onChange={(e) => set('email', e.target.value)} />
        <Feld dunkel label="Telefon" type="tel" autoComplete="tel" value={f.telefon} fehler={fehler.telefon} onChange={(e) => set('telefon', e.target.value)} />
        <Feld dunkel label="Postleitzahl" inputMode="numeric" maxLength={5} autoComplete="postal-code" value={f.plz} fehler={fehler.plz} onChange={(e) => set('plz', e.target.value.replace(/\D/g, ''))} />
        <Feld dunkel label="Ort" autoComplete="address-level2" value={f.ort} fehler={fehler.ort} onChange={(e) => set('ort', e.target.value)} />
      </div>

      <div className="mt-7">
        <span className="label text-white/80">Wunschtermin für die Besichtigung (optional)</span>
        <div className="grid gap-3 sm:grid-cols-3">
          {tage.map((t) => (
            <div key={t.key} className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <p className="px-1 pb-2 text-sm font-bold">{t.kurz}</p>
              <div className="grid grid-cols-2 gap-2">
                {(['Vormittag', 'Nachmittag'] as const).map((z) => {
                  const wert = `${t.lang}, ${z}`
                  const an = f.termin === wert
                  return (
                    <button key={z} type="button" onClick={() => set('termin', an ? '' : wert)} className={cn('rounded-full px-2 py-2 text-xs font-bold transition', an ? 'bg-brand-500 text-white' : 'bg-white/8 text-white/70 hover:bg-white/15')}>{z}</button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-white/45">Kein Termin gewählt? Dann ruft dich der Händler an und ihr stimmt euch ab.</p>
      </div>

      <div className="mt-7 space-y-1">
        <Checkbox dunkel checked={f.datenschutz} onChange={(v) => set('datenschutz', v)}
          label={<>Ich stimme zu, dass meine Angaben zur Angebotserstellung an passende Partnerhändler und den CarPark24 Ankauf weitergegeben werden. Die <a href="#/datenschutz" className="underline underline-offset-2">Datenschutzerklärung</a> habe ich gelesen.</>} />
        {fehler.datenschutz && <span className="block pl-8 text-xs text-danger-500">{fehler.datenschutz}</span>}
      </div>
    </>
  )
}
