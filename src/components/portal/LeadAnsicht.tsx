/* Lead-Detail: Fahrzeugdaten, Fotos, Verkäufer, Schätzung, Angebote, Notizen, Verlauf.
   Genutzt von H3 (Händler) und A3 (Admin), die Aktionen kommen als Slot von der Seite. */
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Mail, MapPin, MessageCircle, Phone, Send, Euro, Check, X, Clock, StickyNote, History, Building2 } from 'lucide-react'
import type { Lead } from '@/data/types'
import { cn } from '@/lib/cn'
import { euro, ez, datumZeit, relativ, zahl, kwPs } from '@/lib/format'
import { useDb } from '@/api/db'
import { haendlerById, nutzerById } from '@/api/selectors'
import { entfernungKm, geoVonPlz } from '@/api'
import { Avatar, Badge, Button, FahrzeugBild, HaendlerBadge, Karte, Textfeld } from '@/components/ui'
import { LeadStatusBadge } from './StatusBadge'

export const WUNSCH_TEXT = { sofortverkauf: 'Sofortverkauf', vermittlung: 'Vermittlung', inserat: 'Selbst inserieren' } as const

function Zeile({ label, wert }: { label: string; wert: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-2 text-sm">
      <dt className="text-ink-500">{label}</dt>
      <dd className="text-right font-bold">{wert}</dd>
    </div>
  )
}

interface Props {
  lead: Lead
  /** Karte mit Aktionen oben in der rechten Spalte */
  aktionen?: ReactNode
  /** Zeigt Notizfeld, wenn gesetzt */
  onNotiz?: (text: string) => Promise<void>
  /** Entfernung Verkäufer zu diesem Standort (Händler-Sicht) */
  entfernungVon?: [number, number]
  /** Händlerkarte anzeigen (Admin-Sicht) */
  mitHaendler?: boolean
}

export function LeadAnsicht({ lead: l, aktionen, onNotiz, entfernungVon, mitHaendler }: Props) {
  const f = l.fahrzeug
  const haendler = useDb((db) => haendlerById(db, l.haendlerId))
  const km = entfernungVon ? entfernungKm(geoVonPlz(l.verkaeufer.plz), entfernungVon) : null
  const tel = l.verkaeufer.telefon
  const wa = `https://wa.me/${tel.replace(/\D/g, '').replace(/^0/, '49')}?text=${encodeURIComponent(`Hallo ${l.verkaeufer.name.split(' ')[0]}, hier ist ${haendler?.firma ?? 'CarPark24'} zu deiner Anfrage ${l.id}.`)}`

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="min-w-0 space-y-6">
        {/* Fahrzeug */}
        <Karte titel={<span className="flex flex-wrap items-center gap-2">{f.marke} {f.modell}{f.variante && <span className="font-medium text-ink-500">{f.variante}</span>}</span>} aktion={<LeadStatusBadge status={l.status} />}>
          <dl className="grid gap-x-8 divide-y divide-ink-100 sm:grid-cols-2 sm:divide-y-0">
            <div className="divide-y divide-ink-100">
              <Zeile label="Erstzulassung" wert={ez(f.erstzulassung)} />
              <Zeile label="Kilometerstand" wert={`${zahl(f.kilometer)} km`} />
              <Zeile label="Kraftstoff" wert={f.kraftstoff} />
              <Zeile label="Getriebe" wert={f.getriebe} />
              <Zeile label="Leistung" wert={f.leistungKw ? kwPs(f.leistungKw) : 'nicht angegeben'} />
            </div>
            <div className="divide-y divide-ink-100">
              <Zeile label="Zustand" wert={<span className="capitalize">{f.zustand}</span>} />
              <Zeile label="Unfallfrei" wert={f.unfallfrei ? 'Ja' : 'Nein'} />
              <Zeile label="Scheckheft" wert={f.scheckheft ? 'Ja' : 'Nein'} />
              <Zeile label="Vorbesitzer" wert={String(f.vorbesitzer)} />
              <Zeile label="HU bis" wert={ez(f.hu)} />
            </div>
          </dl>
          {f.farbe && <p className="mt-3 text-sm text-ink-500">Farbe: <b className="text-ink-900">{f.farbe}</b></p>}
          {f.maengel && <div className="mt-4 rounded-2xl bg-signal-100 p-4 text-sm"><p className="font-bold text-[#8a5a00]">Mängel laut Verkäufer</p><p className="mt-1 text-ink-800">{f.maengel}</p></div>}
          {f.ausstattung.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {f.ausstattung.map((a) => <span key={a} className="rounded-full bg-ink-100 px-3 py-1.5 text-xs font-semibold text-ink-700">{a}</span>)}
            </div>
          )}
        </Karte>

        {/* Fotos */}
        <Karte titel={`Fotos (${f.bilder.length})`}>
          {f.bilder.length ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {f.bilder.map((b, i) => <FahrzeugBild key={i} src={b} alt={`${f.marke} ${f.modell}, Foto ${i + 1}`} label={`${f.marke} ${f.modell}`} className="aspect-[3/2] w-full rounded-2xl" />)}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-ink-200 p-6 text-center text-sm text-ink-500">Der Verkäufer hat noch keine Fotos hochgeladen. Du kannst sie bei der Besichtigung machen oder per Nachricht anfordern.</p>
          )}
        </Karte>

        {/* Angebote */}
        <Karte titel={`Angebote (${l.angebote.length})`}>
          {l.angebote.length === 0 ? <p className="text-sm text-ink-500">Es wurde noch kein Angebot abgegeben.</p> : (
            <ul className="divide-y divide-ink-100">
              {[...l.angebote].reverse().map((a) => <AngebotZeile key={a.id} a={a} />)}
            </ul>
          )}
        </Karte>

        {/* Notizen */}
        {(l.notizen.length > 0 || onNotiz) && (
          <Karte titel={<span className="flex items-center gap-2"><StickyNote className="size-5 text-ink-400" />Interne Notizen</span>}>
            {onNotiz && <NotizFormular onSend={onNotiz} />}
            <ul className={cn('space-y-3', onNotiz && 'mt-5')}>
              {l.notizen.map((n) => <NotizZeile key={n.id} autorId={n.autorId} text={n.text} zeit={n.erstelltAm} />)}
              {l.notizen.length === 0 && <li className="text-sm text-ink-500">Noch keine Notizen.</li>}
            </ul>
          </Karte>
        )}

        {/* Verlauf */}
        <Karte titel={<span className="flex items-center gap-2"><History className="size-5 text-ink-400" />Verlauf</span>}>
          <ol className="relative space-y-5 border-l-2 border-ink-100 pl-6">
            {[...l.verlauf].reverse().map((e) => (
              <li key={e.id} className="relative">
                <span className="absolute top-1 -left-[31px] size-3 rounded-full bg-brand-500 ring-4 ring-white" />
                <p className="text-sm font-semibold">{e.text}</p>
                <p className="text-xs text-ink-500">{datumZeit(e.zeit)}</p>
              </li>
            ))}
          </ol>
        </Karte>
      </div>

      {/* Rechte Spalte */}
      <div className="space-y-6">
        {aktionen}

        <Karte titel="Verkäufer">
          <div className="flex items-center gap-3">
            <Avatar name={l.verkaeufer.name} groesse={46} />
            <div className="min-w-0">
              <p className="font-bold">{l.verkaeufer.name}</p>
              <p className="flex items-center gap-1 text-sm text-ink-500"><MapPin className="size-3.5" /><span>{l.verkaeufer.plz} {l.verkaeufer.ort}{km !== null ? `, ${km} km entfernt` : ''}</span></p>
            </div>
          </div>
          <div className="mt-4 grid gap-2">
            <a href={`tel:${tel.replace(/[^\d+]/g, '')}`} className="flex items-center gap-3 rounded-2xl bg-ink-50 px-4 py-3 text-sm font-bold transition hover:bg-ink-100"><Phone className="size-4 text-brand-600" />{tel}</a>
            <a href={`mailto:${l.verkaeufer.email}`} className="flex items-center gap-3 rounded-2xl bg-ink-50 px-4 py-3 text-sm font-bold transition hover:bg-ink-100"><Mail className="size-4 text-brand-600" /><span className="truncate">{l.verkaeufer.email}</span></a>
            <a href={wa} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl bg-ink-50 px-4 py-3 text-sm font-bold transition hover:bg-ink-100"><MessageCircle className="size-4 text-whatsapp" />WhatsApp schreiben</a>
          </div>
        </Karte>

        <Karte titel="Bewertung und Wunsch">
          <p className="text-sm text-ink-500">Automatische Schätzung</p>
          <p className="price text-3xl">{euro(l.schaetzung.min)} <span className="text-ink-400">bis</span> {euro(l.schaetzung.max)}</p>
          <dl className="mt-3 divide-y divide-ink-100">
            <Zeile label="Preisvorstellung" wert={l.preisvorstellung ? euro(l.preisvorstellung) : 'nicht angegeben'} />
            <Zeile label="Verkaufswunsch" wert={<Badge ton="brand">{WUNSCH_TEXT[l.wunsch]}</Badge>} />
            <Zeile label="Eingang" wert={relativ(l.erstelltAm)} />
            <Zeile label="Quelle" wert={<span className="capitalize">{l.quelle}</span>} />
            {l.ankaufpreis ? <Zeile label="Ankaufpreis" wert={euro(l.ankaufpreis)} /> : null}
            {l.verlustGrund ? <Zeile label="Verlustgrund" wert={l.verlustGrund} /> : null}
          </dl>
        </Karte>

        {mitHaendler && (
          <Karte titel="Zuständiger Händler">
            {haendler ? (
              <Link to={`/admin/haendler/${haendler.id}`} className="flex items-center gap-3 hover:underline">
                <HaendlerBadge kuerzel={haendler.kuerzel} farbe={haendler.farbe} groesse={46} />
                <div><p className="font-bold">{haendler.firma}</p><p className="text-sm text-ink-500">{haendler.ort}{haendler.eigenbetrieb ? ', Eigenbetrieb' : ', Partner'}</p></div>
              </Link>
            ) : <p className="flex items-center gap-2 text-sm text-ink-500"><Building2 className="size-4" />Noch keinem Händler zugewiesen.</p>}
          </Karte>
        )}
      </div>
    </div>
  )
}

function AngebotZeile({ a }: { a: Lead['angebote'][number] }) {
  const h = useDb((db) => haendlerById(db, a.haendlerId))
  const ton = a.status === 'angenommen' ? 'success' : a.status === 'offen' ? 'signal' : a.status === 'abgelehnt' ? 'danger' : 'neutral'
  const text = { offen: 'Offen', angenommen: 'Angenommen', abgelehnt: 'Abgelehnt', abgelaufen: 'Abgelaufen' }[a.status]
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0">
      <span className="flex size-10 items-center justify-center rounded-xl bg-ink-100"><Euro className="size-5 text-ink-600" /></span>
      <div className="min-w-0 flex-1">
        <p className="price text-xl">{euro(a.betrag)}</p>
        <p className="truncate text-xs text-ink-500">{h?.firma} · {a.status === 'offen' ? `gültig bis ${datumZeit(a.gueltigBis)}` : relativ(a.erstelltAm)}</p>
      </div>
      <Badge ton={ton}>{a.status === 'angenommen' ? <Check className="size-3" /> : a.status === 'abgelehnt' ? <X className="size-3" /> : a.status === 'offen' ? <Clock className="size-3" /> : null}{text}</Badge>
    </li>
  )
}

function NotizZeile({ autorId, text, zeit }: { autorId: string; text: string; zeit: string }) {
  const n = useDb((db) => nutzerById(db, autorId))
  return (
    <li className="rounded-2xl bg-ink-50 p-4">
      <p className="text-sm whitespace-pre-line">{text}</p>
      <p className="mt-2 text-xs text-ink-500">{n ? `${n.vorname} ${n.nachname}` : 'Unbekannt'} · {relativ(zeit)}</p>
    </li>
  )
}

function NotizFormular({ onSend }: { onSend: (t: string) => Promise<void> }) {
  const [t, setT] = useState('')
  const [sendet, setSendet] = useState(false)
  return (
    <form onSubmit={async (e) => { e.preventDefault(); if (!t.trim()) return; setSendet(true); await onSend(t.trim()); setT(''); setSendet(false) }} className="flex items-end gap-2">
      <div className="flex-1"><Textfeld aria-label="Neue Notiz" placeholder="Notiz für das Team, der Verkäufer sieht sie nicht" value={t} onChange={(e) => setT(e.target.value)} className="min-h-20" /></div>
      <Button type="submit" laedt={sendet} disabled={!t.trim()} icon={<Send className="size-4" />}>Speichern</Button>
    </form>
  )
}
