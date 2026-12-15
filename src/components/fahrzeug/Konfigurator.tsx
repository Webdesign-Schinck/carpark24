/* =========================================================
   Konfigurator im Hero: "Auto verkaufen" mit Live-Preis und "Auto kaufen" mit Trefferzahl.
   Startet vorbelegt, damit sofort Zahlen erscheinen. Jede Änderung rechnet live neu.
   ========================================================= */
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, ChevronDown, Search, Sparkles, TrendingUp } from 'lucide-react'
import { cn } from '@/lib/cn'
import { euro, zahl } from '@/lib/format'
import { MARKEN, modelleVon, schaetzePreis } from '@/lib/bewertung'
import { BELIEBTE_MARKEN } from '@/lib/marken'
import { Auswahl, Button } from '@/components/ui'
import { CountUp } from '@/components/motion'
import { MarkenKacheln, MarkenLogo } from './Marken'
import { useDb } from '@/api/db'
import { aktiveFahrzeuge } from '@/api/selectors'

const JAHR_JETZT = new Date().getFullYear()
const JAHRE = Array.from({ length: 25 }, (_, i) => String(JAHR_JETZT - i))
const KM_MAX = 300000

type Tab = 'verkaufen' | 'kaufen'

export function Konfigurator({ className }: { className?: string }) {
  const [tab, setTab] = useState<Tab>('verkaufen')
  return (
    <div className={cn('card-dark overflow-hidden rounded-xl3 p-4 sm:p-6', className)}>
      <div className="grid grid-cols-2 gap-1 rounded-full bg-white/[0.06] p-1">
        {(['verkaufen', 'kaufen'] as Tab[]).map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} className="relative rounded-full py-2.5 text-sm font-bold transition">
            {tab === t && <motion.span layoutId="konf-tab" className="absolute inset-0 rounded-full bg-white" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
            <span className={cn('relative', tab === t ? 'text-ink-900' : 'text-white/65')}>{t === 'verkaufen' ? 'Auto verkaufen' : 'Auto kaufen'}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}>
          {tab === 'verkaufen' ? <Verkaufen /> : <Kaufen />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/* ---------- Markenzeile: 8 Logos plus "Alle Marken" ---------- */
function MarkenZeile({ marke, setMarke, marken }: { marke: string; setMarke: (m: string) => void; marken: string[] }) {
  const [alle, setAlle] = useState(false)
  const oben = BELIEBTE_MARKEN.filter((m) => marken.includes(m)).slice(0, 7)
  const zeige = oben.includes(marke) || !marke ? oben : [marke, ...oben.slice(0, 6)]
  return (
    <div>
      <MarkenKacheln wert={marke} onChange={setMarke} marken={[...zeige]} dunkel klein extra={
        <button type="button" onClick={() => setAlle((v) => !v)} aria-expanded={alle}
          className={cn('flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed px-1 py-2 transition', alle ? 'border-brand-400 bg-brand-500/15' : 'border-white/20 hover:border-white/45')}>
          <span className="flex size-9 items-center justify-center rounded-xl bg-white/10 text-sm font-extrabold text-white">+{marken.length - zeige.length}</span>
          <span className="flex items-center text-[0.66rem] font-bold text-white/70">Mehr<ChevronDown className={cn('size-3 transition', alle && 'rotate-180')} /></span>
        </button>
      } />
      <AnimatePresence initial={false}>
        {alle && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="flex flex-wrap gap-1.5 pt-2">
              {marken.filter((m) => !zeige.includes(m)).map((m) => (
                <button key={m} type="button" onClick={() => { setMarke(m); setAlle(false) }} className="inline-flex items-center gap-1.5 rounded-full border border-white/10 py-0.5 pr-3 pl-0.5 text-xs font-semibold text-white/75 hover:border-white/35">
                  <MarkenLogo dekorativ marke={m} className="size-6 rounded-full p-0.5" />{m}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ---------- Verkaufen: sofort ein Preis ---------- */
function Verkaufen() {
  const nav = useNavigate()
  const [marke, setMarke] = useState('Volkswagen')
  const [modell, setModell] = useState('Golf')
  const [jahr, setJahr] = useState('2019')
  const [km, setKm] = useState(80000)

  const waehleMarke = (m: string) => { setMarke(m); setModell(modelleVon(m)[0] ?? '') }
  const preis = useMemo(() => schaetzePreis({ marke, modell, erstzulassung: `${jahr}-06`, kilometer: km, zustand: 'gut', unfallfrei: true, scheckheft: true }), [marke, modell, jahr, km])
  const anteil = (km / KM_MAX) * 100

  return (
    <form className="mt-5" onSubmit={(e) => { e.preventDefault(); nav(`/verkaufen?marke=${encodeURIComponent(marke)}&modell=${encodeURIComponent(modell)}&jahr=${jahr}&km=${km}`) }}>
      <p className="mb-2.5 text-sm font-bold text-white/85">Welche Marke fährst du?</p>
      <MarkenZeile marke={marke} setMarke={waehleMarke} marken={MARKEN} />

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <Auswahl dunkel aria-label="Modell" value={modell} onChange={(e) => setModell(e.target.value)}>
          {modelleVon(marke).map((m) => <option key={m}>{m}</option>)}
        </Auswahl>
        <Auswahl dunkel aria-label="Baujahr" value={jahr} onChange={(e) => setJahr(e.target.value)}>
          {JAHRE.map((j) => <option key={j} value={j}>Baujahr {j}</option>)}
        </Auswahl>
      </div>

      <div className="mt-4">
        <div className="flex items-baseline justify-between">
          <span className="text-sm font-bold text-white/85">Kilometerstand</span>
          <span className="price text-lg tabular-nums">{zahl(km)} km</span>
        </div>
        <input type="range" min={0} max={KM_MAX} step={5000} value={km} onChange={(e) => setKm(Number(e.target.value))} aria-label="Kilometerstand"
          className="regler mt-3" style={{ ['--wert' as string]: `${anteil}%` }} />
      </div>

      {/* Live-Preis */}
      <div className="relative mt-5 overflow-hidden rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 p-4 sm:p-5">
        <div className="absolute -top-10 -right-8 size-36 rounded-full bg-white/15 blur-2xl" />
        <div className="relative flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-bold text-white/80"><span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full bg-success-500" /><span className="relative size-2 rounded-full bg-success-500" /></span>Dein {modell || marke} ist ungefähr wert</p>
            <p className="price mt-1 text-[1.75rem] leading-none whitespace-nowrap sm:text-4xl">
              <CountUp wert={preis.min} format={(v) => euro(Math.round(v / 100) * 100)} />
              <span className="text-lg text-white/60 sm:text-2xl"> bis </span>
              <CountUp wert={preis.max} format={(v) => euro(Math.round(v / 100) * 100)} />
            </p>
          </div>
          <TrendingUp className="mb-1 hidden size-7 shrink-0 text-white/50 sm:block" />
        </div>
      </div>

      <Button type="submit" groesse="lg" block magnetisch className="mt-4" iconRechts={<ArrowRight className="size-5" />}>Verbindliches Angebot holen</Button>
      <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs font-semibold text-white/60">
        {['Kostenlos', 'Angebot in 24 Std.', 'Geld sofort'].map((t) => <span key={t} className="flex items-center gap-1"><Check className="size-3.5 text-success-500" />{t}</span>)}
      </div>
    </form>
  )
}

/* ---------- Kaufen: Trefferzahl live ---------- */
const PREISE = [5000, 10000, 15000, 20000, 30000, 50000, 75000, 100000]
function Kaufen() {
  const nav = useNavigate()
  const fahrzeuge = useDb(aktiveFahrzeuge)
  const [marke, setMarke] = useState('')
  const [modell, setModell] = useState('')
  const [preisBis, setPreisBis] = useState('')

  const marken = useMemo(() => [...new Set(fahrzeuge.map((f) => f.marke))].sort((a, b) => a.localeCompare(b, 'de')), [fahrzeuge])
  const modelle = useMemo(() => [...new Set(fahrzeuge.filter((f) => f.marke === marke).map((f) => f.modell))].sort(), [fahrzeuge, marke])
  const treffer = fahrzeuge.filter((f) => (!marke || f.marke === marke) && (!modell || f.modell === modell) && (!preisBis || f.preis <= Number(preisBis))).length

  const ziel = () => {
    const p = new URLSearchParams()
    if (marke) p.set('marke', marke)
    if (modell) p.set('modell', modell)
    if (preisBis) p.set('pmax', preisBis)
    nav(`/boerse${p.toString() ? `?${p}` : ''}`)
  }

  return (
    <form className="mt-5" onSubmit={(e) => { e.preventDefault(); ziel() }}>
      <p className="mb-2.5 text-sm font-bold text-white/85">Welche Marke suchst du?</p>
      <MarkenZeile marke={marke} setMarke={(m) => { setMarke(m === marke ? '' : m); setModell('') }} marken={marken} />
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <Auswahl dunkel aria-label="Modell" value={modell} disabled={!marke} onChange={(e) => setModell(e.target.value)}>
          <option value="">{marke ? 'Alle Modelle' : 'Erst Marke wählen'}</option>
          {modelle.map((m) => <option key={m}>{m}</option>)}
        </Auswahl>
        <Auswahl dunkel aria-label="Preis bis" value={preisBis} onChange={(e) => setPreisBis(e.target.value)}>
          <option value="">Preis beliebig</option>
          {PREISE.map((p) => <option key={p} value={p}>bis {euro(p)}</option>)}
        </Auswahl>
      </div>
      <div className="mt-5 flex items-center gap-4 rounded-2xl bg-white/[0.05] p-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-500/20 text-brand-300"><Sparkles className="size-6" /></span>
        <p className="text-sm text-white/70"><span className="price block text-3xl text-white"><CountUp wert={treffer} format={(v) => String(Math.round(v))} /></span>passende Fahrzeuge von Händlern und privat</p>
      </div>
      <Button type="submit" groesse="lg" block magnetisch className="mt-4" icon={<Search className="relative size-5" />} disabled={!treffer}>{treffer} {treffer === 1 ? 'Auto' : 'Autos'} ansehen</Button>
    </form>
  )
}
