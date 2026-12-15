/* K3: Anfrage-Detail im Verkäuferkonto. Spezifikation: planung/BAUPLAN.md, Abschnitt K3. */
import { useParams, Link } from 'react-router-dom'
import { CalendarDays, Info, Mail, MapPin, MessageSquare, Phone } from 'lucide-react'
import { PortalSeite } from '@/components/layout/Portal'
import { Badge, Button, FahrzeugBild, HaendlerBadge, Karte, Leer } from '@/components/ui'
import { AngebotKarte } from '@/components/portal/AngebotKarte'
import { LeadStatusBadge, LeadStepper } from '@/components/portal/StatusBadge'
import { WUNSCH_TEXT } from '@/components/portal/LeadAnsicht'
import { useDb } from '@/api/db'
import { haendlerById, leadById, nutzerVonHaendler } from '@/api/selectors'
import { useSession } from '@/store/session'
import { datumZeit, euro, ez, kwPs, zahl } from '@/lib/format'

export default function AnfrageDetail() {
  const { id = '' } = useParams()
  const s = useSession()
  const lead = useDb((db) => leadById(db, id))
  const h = useDb((db) => haendlerById(db, lead?.haendlerId))
  const kontakt = useDb((db) => (lead?.haendlerId ? nutzerVonHaendler(db, lead.haendlerId) : undefined))
  const termin = useDb((db) => (lead?.terminId ? db.termine.find((t) => t.id === lead.terminId) : undefined))

  /* In der Vorschau darf auch eine Anfrage ohne Konto geöffnet werden (Weg von der Danke-Seite) */
  const darf = lead && (!lead.verkaeufer.nutzerId || lead.verkaeufer.nutzerId === s.nutzerId)
  if (!lead || !darf)
    return (
      <PortalSeite titel="Anfrage nicht verfügbar" zurueck={{ to: '/konto/anfragen', label: 'Alle Anfragen' }}>
        <Leer icon={<Info className="size-6" />} titel="Diese Anfrage gibt es nicht in deinem Konto" aktion={<Button to="/konto/anfragen">Zu meinen Anfragen</Button>} />
      </PortalSeite>
    )

  const f = lead.fahrzeug
  const offen = lead.angebote.find((a) => a.status === 'offen')
  const angenommen = lead.angebote.find((a) => a.status === 'angenommen')

  return (
    <PortalSeite titel={`${f.marke} ${f.modell}`} untertitel={<span className="flex flex-wrap items-center gap-2">Vorgang {lead.id}<LeadStatusBadge status={lead.status} /></span>} zurueck={{ to: '/konto/anfragen', label: 'Alle Anfragen' }}>
      <div className="card-light mb-6 p-5 sm:p-6"><LeadStepper status={lead.status} /></div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-6">
          {offen && <AngebotKarte lead={lead} angebot={offen} />}
          {angenommen && (
            <div className="rounded-xl3 bg-success-100 p-6">
              <Badge ton="success">Angebot angenommen</Badge>
              <p className="price mt-3 text-4xl">{euro(angenommen.betrag)}</p>
              <p className="mt-1 text-sm text-ink-700">Dein Händler meldet sich zur Übergabe. Die Auszahlung erfolgt bei Übergabe per Echtzeitüberweisung.</p>
            </div>
          )}
          {lead.ankaufpreis ? <div className="rounded-xl3 bg-ink-900 p-6 text-white"><p className="text-sm text-white/60">Verkauft für</p><p className="price text-4xl">{euro(lead.ankaufpreis)}</p></div> : null}

          <Karte titel="Dein Fahrzeug">
            <div className="grid gap-5 sm:grid-cols-[200px_1fr]">
              <FahrzeugBild src={f.bilder[0]} alt={f.modell} label={`${f.marke} ${f.modell}`} className="aspect-[3/2] w-full rounded-2xl" />
              <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                {([['Erstzulassung', ez(f.erstzulassung)], ['Kilometerstand', `${zahl(f.kilometer)} km`], ['Kraftstoff', f.kraftstoff], ['Getriebe', f.getriebe], ['Leistung', f.leistungKw ? kwPs(f.leistungKw) : 'offen'], ['Zustand', f.zustand], ['Unfallfrei', f.unfallfrei ? 'Ja' : 'Nein'], ['Scheckheft', f.scheckheft ? 'Ja' : 'Nein']] as const).map(([k, v]) => (
                  <div key={k}><dt className="text-ink-500">{k}</dt><dd className="font-bold capitalize">{v}</dd></div>
                ))}
              </dl>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl bg-ink-50 p-4 text-sm">
              <span className="text-ink-500">Automatische Schätzung</span><b className="price text-lg">{euro(lead.schaetzung.min)} bis {euro(lead.schaetzung.max)}</b>
              <Badge ton="brand">{WUNSCH_TEXT[lead.wunsch]}</Badge>
              {lead.preisvorstellung ? <span className="text-ink-500">Dein Wunsch: <b className="text-ink-900">{euro(lead.preisvorstellung)}</b></span> : null}
            </div>
          </Karte>

          <Karte titel="Verlauf">
            <ol className="relative space-y-5 border-l-2 border-ink-100 pl-6">
              {[...lead.verlauf].reverse().filter((e) => e.typ !== 'notiz').map((e) => (
                <li key={e.id} className="relative">
                  <span className="absolute top-1 -left-[31px] size-3 rounded-full bg-brand-500 ring-4 ring-white" />
                  <p className="text-sm font-semibold">{e.text}</p>
                  <p className="text-xs text-ink-500">{datumZeit(e.zeit)}</p>
                </li>
              ))}
            </ol>
          </Karte>
        </div>

        <div className="space-y-6">
          <Karte titel="Dein Ansprechpartner">
            {h ? (
              <>
                <div className="flex items-center gap-3">
                  <HaendlerBadge kuerzel={h.kuerzel} farbe={h.farbe} groesse={52} />
                  <div><p className="font-bold">{h.firma}</p><p className="flex items-center gap-1 text-sm text-ink-500"><MapPin className="size-3.5" />{h.plz} {h.ort}</p></div>
                </div>
                {h.eigenbetrieb ? <Badge ton="brand" className="mt-3">Eigener Ankauf</Badge> : <Badge ton="info" className="mt-3">Partnerhändler</Badge>}
                <div className="mt-4 grid gap-2">
                  <a href={`tel:${h.telefon.replace(/[^\d+]/g, '')}`} className="flex items-center gap-3 rounded-2xl bg-ink-50 px-4 py-3 text-sm font-bold hover:bg-ink-100"><Phone className="size-4 text-brand-600" />{h.telefon}</a>
                  <a href={`mailto:${h.email}`} className="flex items-center gap-3 rounded-2xl bg-ink-50 px-4 py-3 text-sm font-bold hover:bg-ink-100"><Mail className="size-4 text-brand-600" /><span className="truncate">{h.email}</span></a>
                  <Link to="/konto/nachrichten" className="flex items-center gap-3 rounded-2xl bg-brand-500 px-4 py-3 text-sm font-bold text-white hover:bg-brand-600"><MessageSquare className="size-4" />Nachricht schreiben{kontakt ? ` an ${kontakt.vorname}` : ''}</Link>
                </div>
              </>
            ) : <p className="text-sm text-ink-500">Wir suchen noch den passenden Händler für dein Fahrzeug. Du hörst heute noch von uns.</p>}
          </Karte>

          <Karte titel="Termin">
            {termin ? (
              <div className="flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-ink-900 text-white"><CalendarDays className="size-5" /></span>
                <div>
                  <p className="font-bold">{termin.titel}</p>
                  <p className="text-sm text-ink-500">{datumZeit(termin.start)}</p>
                  <p className="text-sm text-ink-500">{termin.ort}</p>
                  <Badge ton={termin.status === 'bestaetigt' ? 'success' : 'neutral'} className="mt-2">{termin.status === 'bestaetigt' ? 'Bestätigt' : 'Geplant'}</Badge>
                </div>
              </div>
            ) : <p className="text-sm text-ink-500">Noch kein Termin vereinbart. Dein Händler schlägt dir einen Termin vor.</p>}
          </Karte>
        </div>
      </div>
    </PortalSeite>
  )
}
