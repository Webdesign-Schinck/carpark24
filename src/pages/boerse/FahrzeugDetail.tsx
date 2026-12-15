/* B2: Fahrzeugdetail. Spezifikation: planung/BAUPLAN.md, Abschnitt B2. */
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ChevronLeft, ChevronRight, Phone, MessageSquare, Heart, Share2, BadgeCheck, MapPin, Star, ShieldCheck, Flag, Eye, Hash, Maximize2,
  CalendarDays, Gauge, Zap, Fuel, Cog, Palette, Users, ClipboardCheck, DoorOpen, Armchair, Droplets, Leaf, ArrowRight, Car, Calculator, Repeat, Check,
} from 'lucide-react'
import { cn } from '@/lib/cn'
import { useDb } from '@/api/db'
import { anbieter, fahrzeugById, aktiveFahrzeuge, nutzerVonHaendler } from '@/api/selectors'
import { starteKonversation, toggleMerkliste, zaehleAufruf } from '@/api'
import { euro, ez, kwPs, zahl, relativ } from '@/lib/format'
import { FahrzeugKarte } from '@/components/fahrzeug/FahrzeugKarte'
import { Auswahl, Avatar, Badge, Button, FahrzeugBild, HaendlerBadge, Karte, Lightbox, Modal, Textfeld, WhatsAppIcon } from '@/components/ui'
import { CountUp, Reveal, WordReveal } from '@/components/motion'
import { useSession } from '@/store/session'
import { useToast } from '@/store/toast'

const ZINS = 5.99 // Demo-Sollzins in Prozent

function Datum({ icon, label, wert }: { icon: ReactNode; label: string; wert: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-2xl bg-ink-50 p-3.5 sm:gap-3 sm:p-4">
      <span className="mt-0.5 text-brand-600">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-ink-500">{label}</p>
        <p className="mt-0.5 font-bold text-ink-900">{wert}</p>
      </div>
    </div>
  )
}

export default function FahrzeugDetail() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const s = useSession()
  const toast = useToast()
  const f = useDb((db) => fahrzeugById(db, id))
  const a = useDb((db) => (f ? anbieter(db, f) : null))
  const empfaenger = useDb((db) => (f ? (f.anbieterTyp === 'haendler' ? nutzerVonHaendler(db, f.anbieterId)?.id : f.anbieterId) : undefined))
  const alleAktiv = useDb(aktiveFahrzeuge)
  const gemerkt = useDb((db) => (db.merkliste[s.merkKey] ?? []).includes(id))

  const [bild, setBild] = useState(0)
  const [lightbox, setLightbox] = useState<number | null>(null)
  const [alleAusstattung, setAlleAusstattung] = useState(false)
  const [nachrichtOffen, setNachrichtOffen] = useState(false)
  const [meldenOffen, setMeldenOffen] = useState(false)
  const [text, setText] = useState('')
  const [sendet, setSendet] = useState(false)
  const [melden, setMelden] = useState({ grund: 'Betrug oder Fälschung', text: '' })

  /* Finanzierung */
  const [anzahlung, setAnzahlung] = useState(0)
  const [laufzeit, setLaufzeit] = useState(48)

  useEffect(() => { if (id) zaehleAufruf(id) }, [id])
  useEffect(() => { setBild(0); setAlleAusstattung(false); window.scrollTo(0, 0) }, [id])
  useEffect(() => {
    if (f) setText(`Hallo, ich interessiere mich für Ihren ${f.marke} ${f.modell} (${euro(f.preis)}). Ist das Fahrzeug noch verfügbar?`)
  }, [f?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const aehnliche = useMemo(
    () => (f ? alleAktiv.filter((x) => x.id !== f.id && x.kategorie === f.kategorie && x.preis >= f.preis * 0.7 && x.preis <= f.preis * 1.3).slice(0, 3) : []),
    [alleAktiv, f],
  )

  if (!f || !a)
    return (
      <section className="bg-ink-50 px-5 pt-44 pb-32 text-center text-ink-900">
        <h1 className="h-display text-4xl sm:text-6xl">Dieses Inserat gibt es nicht mehr.</h1>
        <p className="mx-auto mt-4 max-w-md text-ink-500">Vielleicht wurde das Fahrzeug verkauft oder das Inserat entfernt.</p>
        <div className="mt-8"><Button to="/boerse" variante="dark" groesse="lg" magnetisch>Zur Fahrzeugbörse</Button></div>
      </section>
    )

  const bilder = f.bilder.length ? f.bilder : ['']
  const telefon = a.haendler?.telefon ?? a.nutzer?.telefon
  const wa = telefon ? `https://wa.me/${telefon.replace(/\D/g, '').replace(/^0/, '49')}?text=${encodeURIComponent(`Hallo, ich interessiere mich für den ${f.marke} ${f.modell} (${f.id}) bei CarPark24.`)}` : undefined
  const betrag = Math.max(0, f.preis - anzahlung)
  const r = ZINS / 100 / 12
  const rate = betrag === 0 ? 0 : (betrag * r) / (1 - Math.pow(1 + r, -laufzeit))
  const ausstattung = alleAusstattung ? f.ausstattung : f.ausstattung.slice(0, 8)
  const eigenes = !!s.nutzerId && s.nutzerId === empfaenger

  const sende = async () => {
    if (!s.nutzerId || !empfaenger) return
    if (text.trim().length < 5) return toast('Bitte schreibe eine kurze Nachricht', 'fehler')
    setSendet(true)
    await starteKonversation(`${f.marke} ${f.modell}`, [s.nutzerId, empfaenger], text.trim(), { fahrzeugId: f.id })
    setSendet(false)
    setNachrichtOffen(false)
    toast('Nachricht gesendet. Die Antwort findest du im Postfach.')
    nav(s.rolle === 'haendler' ? '/portal/nachrichten' : '/konto/nachrichten')
  }

  const teilen = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast('Link kopiert')
    } catch {
      toast('Kopieren hat nicht geklappt', 'fehler')
    }
  }

  return (
    <div className="bg-ink-50 pb-24 text-ink-900">
      <div className="container-x pt-28 sm:pt-32">
        {/* Brotkrumen */}
        <nav aria-label="Brotkrumen" className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-ink-500">
          <Link to="/boerse" className="hover:text-ink-900">Fahrzeugbörse</Link><ChevronRight className="size-3.5" />
          <Link to={`/boerse?marke=${encodeURIComponent(f.marke)}`} className="hover:text-ink-900">{f.marke}</Link><ChevronRight className="size-3.5" />
          <span className="text-ink-900">{f.modell}</span>
        </nav>

        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          {/* Linke Spalte */}
          <div className="min-w-0 space-y-8">
            {/* Galerie */}
            <Reveal>
              <div className="relative overflow-hidden rounded-xl3 bg-ink-900">
                <button className="block w-full" onClick={() => setLightbox(bild)} aria-label="Bild vergrößern" data-cursor="Vergrößern">
                  <FahrzeugBild src={bilder[bild]} alt={`${f.titel}, Bild ${bild + 1}`} label={`${f.marke} ${f.modell}`} className="aspect-[3/2] w-full" />
                </button>
                <div className="pointer-events-none absolute top-4 left-4 flex flex-wrap gap-2">
                  {f.promotion === 'top' && <Badge ton="signal">Top-Inserat</Badge>}
                  {f.quelle === 'ankauf' && <Badge ton="brand">Aus CarPark24 Ankauf</Badge>}
                </div>
                <span className="pointer-events-none absolute right-4 bottom-4 flex items-center gap-1.5 rounded-full bg-ink-950/75 px-3 py-1.5 text-xs font-bold text-white"><Maximize2 className="size-3.5" />{bild + 1} / {bilder.length}</span>
                {bilder.length > 1 && (
                  <>
                    <button aria-label="Vorheriges Bild" onClick={() => setBild((b) => (b - 1 + bilder.length) % bilder.length)} className="absolute top-1/2 left-3 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-lg transition hover:scale-110"><ChevronLeft /></button>
                    <button aria-label="Nächstes Bild" onClick={() => setBild((b) => (b + 1) % bilder.length)} className="absolute top-1/2 right-3 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-lg transition hover:scale-110"><ChevronRight /></button>
                  </>
                )}
              </div>
              {bilder.length > 1 && (
                <div className="scrollbar-none mt-3 flex gap-2.5 overflow-x-auto pb-1">
                  {bilder.map((b, i) => (
                    <button key={i} onClick={() => setBild(i)} aria-label={`Bild ${i + 1} anzeigen`} className={cn('relative h-20 w-28 shrink-0 overflow-hidden rounded-xl ring-2 transition', i === bild ? 'ring-brand-500' : 'opacity-70 ring-transparent hover:opacity-100')}>
                      <FahrzeugBild src={b} alt="" className="size-full" />
                    </button>
                  ))}
                </div>
              )}
            </Reveal>

            {/* Titel und Preis (mobil, vor den Details) */}
            <div className="lg:hidden"><Kopf f={f} /></div>

            {/* Eckdaten */}
            <Reveal>
              <Karte titel="Eckdaten">
                <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
                  <Datum icon={<CalendarDays className="size-5" />} label="Erstzulassung" wert={ez(f.erstzulassung)} />
                  <Datum icon={<Gauge className="size-5" />} label="Kilometerstand" wert={`${zahl(f.kilometer)} km`} />
                  <Datum icon={<Zap className="size-5" />} label="Leistung" wert={kwPs(f.leistungKw)} />
                  <Datum icon={<Fuel className="size-5" />} label="Kraftstoff" wert={f.kraftstoff} />
                  <Datum icon={<Cog className="size-5" />} label="Getriebe" wert={f.getriebe} />
                  <Datum icon={<Car className="size-5" />} label="Karosserie" wert={f.karosserie} />
                  <Datum icon={<Palette className="size-5" />} label="Farbe" wert={f.farbe} />
                  <Datum icon={<Users className="size-5" />} label="Vorbesitzer" wert={String(f.vorbesitzer)} />
                  <Datum icon={<ClipboardCheck className="size-5" />} label="HU bis" wert={ez(f.hu)} />
                  {f.tueren && <Datum icon={<DoorOpen className="size-5" />} label="Türen" wert={String(f.tueren)} />}
                  {f.sitze && <Datum icon={<Armchair className="size-5" />} label="Sitze" wert={String(f.sitze)} />}
                  {f.verbrauch && <Datum icon={<Droplets className="size-5" />} label="Verbrauch" wert={f.verbrauch} />}
                  {f.co2 && <Datum icon={<Leaf className="size-5" />} label="CO2-Emissionen" wert={f.co2} />}
                  {f.garantieMonate ? <Datum icon={<ShieldCheck className="size-5" />} label="Garantie" wert={`${f.garantieMonate} Monate`} /> : null}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {f.unfallfrei && <Badge ton="success"><Check className="size-3" />Unfallfrei</Badge>}
                  {f.scheckheft && <Badge ton="success"><Check className="size-3" />Scheckheftgepflegt</Badge>}
                  {f.mwstAusweisbar && <Badge ton="info">MwSt. ausweisbar</Badge>}
                </div>
              </Karte>
            </Reveal>

            {/* Ausstattung */}
            {f.ausstattung.length > 0 && (
              <Reveal>
                <Karte titel="Ausstattung">
                  <div className="flex flex-wrap gap-2">
                    {ausstattung.map((x) => <span key={x} className="rounded-full bg-ink-100 px-3.5 py-2 text-sm font-semibold text-ink-700">{x}</span>)}
                  </div>
                  {f.ausstattung.length > 8 && (
                    <button onClick={() => setAlleAusstattung((v) => !v)} className="mt-4 text-sm font-bold text-brand-600 hover:underline">
                      {alleAusstattung ? 'Weniger anzeigen' : `Alle ${f.ausstattung.length} anzeigen`}
                    </button>
                  )}
                </Karte>
              </Reveal>
            )}

            {/* Beschreibung */}
            <Reveal>
              <Karte titel="Beschreibung">
                <p className="leading-relaxed whitespace-pre-line text-ink-700">{f.beschreibung}</p>
              </Karte>
            </Reveal>

            {/* Finanzierung */}
            <Reveal>
              <Karte titel={<span className="flex items-center gap-2"><Calculator className="size-5 text-brand-600" />Finanzierungsrechner</span>}>
                <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
                  <div className="space-y-5">
                    <div>
                      <div className="flex items-center justify-between text-sm"><span className="font-semibold text-ink-700">Anzahlung</span><span className="price text-lg">{euro(anzahlung)}</span></div>
                      <input type="range" min={0} max={Math.round((f.preis * 0.5) / 500) * 500} step={500} value={anzahlung} onChange={(e) => setAnzahlung(Number(e.target.value))} aria-label="Anzahlung" className="mt-2 w-full accent-brand-500" />
                    </div>
                    <Auswahl label="Laufzeit" value={laufzeit} onChange={(e) => setLaufzeit(Number(e.target.value))}>
                      {[24, 36, 48, 60, 72, 84].map((m) => <option key={m} value={m}>{m} Monate</option>)}
                    </Auswahl>
                  </div>
                  <div className="rounded-2xl bg-ink-900 p-6 text-center text-white md:min-w-56">
                    <p className="text-xs font-semibold text-white/60">Monatliche Rate ab</p>
                    <p className="price mt-1 text-4xl"><CountUp wert={rate} dauer={0.6} format={(v) => euro(Math.round(v))} /></p>
                    <p className="mt-2 text-xs text-white/60">{ZINS.toLocaleString('de-DE')} % Sollzins, Kredit {euro(betrag)}</p>
                  </div>
                </div>
                <p className="mt-4 text-xs text-ink-500">Beispielrechnung, kein Angebot. Maßgeblich ist das Angebot der finanzierenden Bank nach Bonitätsprüfung.</p>
              </Karte>
            </Reveal>

            {/* Inzahlungnahme */}
            <Reveal>
              <div className="relative overflow-hidden rounded-xl3 bg-gradient-to-br from-brand-600 to-brand-700 p-7 text-white sm:p-9">
                <div className="absolute -right-10 -bottom-16 size-64 rounded-full bg-white/10 blur-2xl" />
                <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/15"><Repeat className="size-6" /></span>
                    <div>
                      <h3 className="h-card text-2xl">Dein Auto in Zahlung geben</h3>
                      <p className="mt-1 max-w-md text-white/80">Lass dein Fahrzeug bewerten und verrechne den Ankaufspreis direkt mit diesem Auto.</p>
                    </div>
                  </div>
                  <Button to="/verkaufen?wunsch=sofortverkauf" variante="light" groesse="lg" iconRechts={<ArrowRight className="size-5" />}>Auto bewerten</Button>
                </div>
              </div>
            </Reveal>

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-500">
              <span className="flex items-center gap-1.5"><Hash className="size-4" />Inserat {f.id}</span>
              <span className="flex items-center gap-1.5"><Eye className="size-4" />{zahl(f.aufrufe)} Aufrufe</span>
              <span>Eingestellt {relativ(f.erstelltAm)}</span>
              <button onClick={() => setMeldenOffen(true)} className="ml-auto flex items-center gap-1.5 font-semibold hover:text-danger-500"><Flag className="size-4" />Inserat melden</button>
            </div>
          </div>

          {/* Rechte Spalte */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="space-y-4">
              <div className="hidden lg:block"><Kopf f={f} /></div>

              <div className="card-light p-6">
                {a.haendler ? (
                  <Link to={`/haendler/${a.haendler.slug}`} className="group flex items-center gap-4">
                    <HaendlerBadge kuerzel={a.haendler.kuerzel} farbe={a.haendler.farbe} groesse={56} />
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5 font-bold text-ink-900 group-hover:underline">{a.haendler.firma}{a.haendler.verifiziert && <BadgeCheck className="size-4 shrink-0 text-brand-500" />}</span>
                      <span className="mt-0.5 flex items-center gap-1 text-sm text-ink-500"><Star className="size-3.5 fill-signal-500 text-signal-500" />{a.haendler.bewertung.toLocaleString('de-DE')} ({a.haendler.anzahlBewertungen} Bewertungen)</span>
                      <span className="mt-0.5 flex items-center gap-1 text-sm text-ink-500"><MapPin className="size-3.5" />{a.haendler.plz} {a.haendler.ort}</span>
                    </span>
                  </Link>
                ) : (
                  <div className="flex items-center gap-4">
                    <Avatar name={a.nutzer ? `${a.nutzer.vorname} ${a.nutzer.nachname}` : 'Privat'} farbe={a.nutzer?.avatarFarbe} groesse={56} />
                    <span>
                      <span className="block font-bold">{a.name}</span>
                      <span className="mt-0.5 block text-sm text-ink-500">Privatanbieter</span>
                      <span className="mt-0.5 flex items-center gap-1 text-sm text-ink-500"><MapPin className="size-3.5" />{f.plz} {f.ort}</span>
                    </span>
                  </div>
                )}

                <div className="mt-5 grid gap-2.5">
                  <Button magnetisch groesse="lg" block icon={<MessageSquare className="size-5" />} onClick={() => setNachrichtOffen(true)}>Nachricht senden</Button>
                  <div className="grid grid-cols-2 gap-2.5">
                    {telefon && <Button variante="dark" block icon={<Phone className="size-4" />} onClick={() => { window.location.href = `tel:${telefon.replace(/[^\d+]/g, '')}` }}>Anrufen</Button>}
                    {wa && <Button variante="outline" block icon={<WhatsAppIcon className="size-4 text-whatsapp" />} href={wa}>WhatsApp</Button>}
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <Button variante="outline" block icon={<Heart className={cn('size-4', gemerkt && 'fill-danger-500 text-danger-500')} />} onClick={() => { toggleMerkliste(s.merkKey, f.id); toast(gemerkt ? 'Von der Merkliste entfernt' : 'Auf die Merkliste gesetzt', 'info') }}>{gemerkt ? 'Gemerkt' : 'Merken'}</Button>
                    <Button variante="outline" block icon={<Share2 className="size-4" />} onClick={teilen}>Teilen</Button>
                  </div>
                </div>
                <p className="mt-4 flex items-start gap-2 text-xs text-ink-500"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-success-500" />Deine Nachricht geht direkt an den Anbieter. Zahle nie im Voraus an unbekannte Konten.</p>
              </div>
            </div>
          </aside>
        </div>

        {/* Ähnliche Fahrzeuge */}
        {aehnliche.length > 0 && (
          <section className="mt-20">
            <WordReveal text="Ähnliche Fahrzeuge" className="h-section text-3xl sm:text-4xl" />
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {aehnliche.map((x, i) => <Reveal key={x.id} delay={i * 0.08}><FahrzeugKarte f={x} className="h-full" /></Reveal>)}
            </div>
          </section>
        )}
      </div>

      <Lightbox bilder={bilder} index={lightbox} onClose={() => setLightbox(null)} onIndex={setLightbox} alt={f.titel} />

      {/* Nachricht */}
      <Modal offen={nachrichtOffen} onClose={() => setNachrichtOffen(false)} titel={`Nachricht an ${a.name}`}
        fuss={s.angemeldet && !eigenes ? <><Button variante="ghost" onClick={() => setNachrichtOffen(false)}>Abbrechen</Button><Button laedt={sendet} onClick={sende}>Senden</Button></> : undefined}>
        {!s.angemeldet ? (
          <div className="space-y-4">
            <p className="text-ink-700">Um dem Anbieter zu schreiben, brauchst du ein Konto. So bleiben alle Nachrichten an einem Ort und du siehst die Antwort sofort.</p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Button to="/login" groesse="lg" block>Anmelden</Button>
              <Button variante="outline" groesse="lg" block onClick={() => { s.alsRolle('privat'); toast('Demo: du bist jetzt als Thomas Berger angemeldet', 'info') }}>Demo: als Thomas fortfahren</Button>
            </div>
          </div>
        ) : eigenes ? (
          <p className="text-ink-700">Das ist dein eigenes Inserat. Wechsle die Demo-Rolle unten links, um als Interessent zu schreiben.</p>
        ) : (
          <Textfeld label="Deine Nachricht" value={text} onChange={(e) => setText(e.target.value)} className="min-h-36" />
        )}
      </Modal>

      {/* Melden */}
      <Modal offen={meldenOffen} onClose={() => setMeldenOffen(false)} titel="Inserat melden"
        fuss={<><Button variante="ghost" onClick={() => setMeldenOffen(false)}>Abbrechen</Button><Button variante="danger" onClick={() => { setMeldenOffen(false); setMelden({ grund: 'Betrug oder Fälschung', text: '' }); toast('Danke für deinen Hinweis. Wir prüfen das Inserat.') }}>Meldung senden</Button></>}>
        <div className="space-y-4">
          <Auswahl label="Grund" value={melden.grund} onChange={(e) => setMelden((m) => ({ ...m, grund: e.target.value }))}>
            {['Betrug oder Fälschung', 'Falsche Angaben im Inserat', 'Fahrzeug bereits verkauft', 'Anstößiger Inhalt', 'Sonstiges'].map((g) => <option key={g}>{g}</option>)}
          </Auswahl>
          <Textfeld label="Was ist dir aufgefallen? (optional)" value={melden.text} onChange={(e) => setMelden((m) => ({ ...m, text: e.target.value }))} />
        </div>
      </Modal>
    </div>
  )
}

/* Titel, Preis und Badges */
function Kopf({ f }: { f: NonNullable<ReturnType<typeof fahrzeugById>> }) {
  return (
    <div>
      <p className="text-xs font-bold tracking-widest text-ink-500 uppercase">{f.marke}</p>
      <h1 className="h-display mt-1 text-3xl sm:text-4xl">{f.modell} <span className="text-ink-500">{f.variante}</span></h1>
      <p className="price mt-4 text-5xl sm:text-6xl"><CountUp wert={f.preis} format={(v) => euro(Math.round(v))} /></p>
      <p className="mt-1 text-sm font-semibold text-ink-500">{f.preisTyp === 'vb' ? 'Verhandlungsbasis' : 'Festpreis'}{f.mwstAusweisbar && ', MwSt. ausweisbar'}</p>
    </div>
  )
}
