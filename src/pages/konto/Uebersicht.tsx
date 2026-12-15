/* K1: Übersicht im Verkäuferkonto. Spezifikation: planung/BAUPLAN.md, Abschnitt K1. */
import { Link } from 'react-router-dom'
import { ArrowRight, Eye, Heart, MessageSquare, FileText, CarFront, Plus } from 'lucide-react'
import { PortalSeite } from '@/components/layout/Portal'
import { Button, FahrzeugBild, Karte, Leer } from '@/components/ui'
import { AngebotKarte } from '@/components/portal/AngebotKarte'
import { LeadStepper, LeadStatusBadge, InseratStatusBadge } from '@/components/portal/StatusBadge'
import { useDb } from '@/api/db'
import { ungeleseneNachrichten } from '@/api/selectors'
import { useSession } from '@/store/session'
import { euro, relativ } from '@/lib/format'

export default function Uebersicht() {
  const s = useSession()
  const id = s.nutzerId!
  const leads = useDb((db) => db.leads.filter((l) => l.verkaeufer.nutzerId === id).sort((a, b) => b.erstelltAm.localeCompare(a.erstelltAm)))
  const inserate = useDb((db) => db.fahrzeuge.filter((f) => f.anbieterTyp === 'privat' && f.anbieterId === id))
  const ungelesen = useDb((db) => ungeleseneNachrichten(db, id))
  const gemerkt = useDb((db) => (db.merkliste[id] ?? []).map((fid) => db.fahrzeuge.find((f) => f.id === fid)).filter((f) => !!f).slice(0, 3))
  const gemerktAnzahl = useDb((db) => (db.merkliste[id] ?? []).length)

  const mitAngebot = leads.flatMap((l) => l.angebote.filter((a) => a.status === 'offen').map((a) => ({ l, a })))
  const stunde = new Date().getHours()
  const gruss = stunde < 11 ? 'Guten Morgen' : stunde < 18 ? 'Hallo' : 'Guten Abend'

  return (
    <PortalSeite titel={`${gruss}, ${s.nutzer?.vorname}`} untertitel="Hier siehst du alle deine Verkäufe, Inserate und Nachrichten." aktionen={<Button to="/verkaufen" magnetisch icon={<Plus className="size-4" />}>Neues Auto verkaufen</Button>}>
      {/* Offene Angebote: das Wichtigste zuerst */}
      {mitAngebot.length > 0 && (
        <div className={`mb-6 grid gap-5 ${mitAngebot.length > 1 ? 'lg:grid-cols-2' : 'max-w-3xl'}`}>
          {mitAngebot.map(({ l, a }) => (
            <div key={a.id}>
              <Link to={`/konto/anfragen/${l.id}`} className="mb-2 inline-flex text-sm font-bold text-brand-600 hover:underline">{l.fahrzeug.marke} {l.fahrzeug.modell}, Vorgang {l.id}</Link>
              <AngebotKarte lead={l} angebot={a} kompakt />
            </div>
          ))}
        </div>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Karte titel="Meine Verkaufsanfragen" aktion={<Link to="/konto/anfragen" className="text-sm font-bold text-brand-600">Alle ansehen</Link>}>
          {leads.length ? (
            <ul className="divide-y divide-ink-100">
              {leads.slice(0, 3).map((l) => (
                <li key={l.id} className="py-5 first:pt-0 last:pb-0">
                  <Link to={`/konto/anfragen/${l.id}`} className="group block">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold group-hover:underline">{l.fahrzeug.marke} {l.fahrzeug.modell} <span className="font-normal text-ink-500">{l.id}</span></p>
                      <LeadStatusBadge status={l.status} />
                    </div>
                    <p className="mt-0.5 text-sm text-ink-500">Schätzung {euro(l.schaetzung.min)} bis {euro(l.schaetzung.max)}, eingegangen {relativ(l.erstelltAm)}</p>
                    <div className="mt-4"><LeadStepper status={l.status} kompakt /></div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <Leer icon={<FileText className="size-6" />} titel="Noch keine Verkaufsanfrage" text="Lass dein Auto kostenlos bewerten und erhalte Angebote von Händlern." aktion={<Button to="/verkaufen">Auto bewerten</Button>} />}
        </Karte>

        <div className="space-y-6">
          <Karte titel="Nachrichten" aktion={<Link to="/konto/nachrichten" className="text-sm font-bold text-brand-600">Öffnen</Link>}>
            <Link to="/konto/nachrichten" className="flex items-center gap-4">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"><MessageSquare className="size-6" /></span>
              <span>
                <span className="price block text-3xl">{ungelesen}</span>
                <span className="text-sm text-ink-500">{ungelesen === 1 ? 'ungelesene Nachricht' : 'ungelesene Nachrichten'}</span>
              </span>
              <ArrowRight className="ml-auto size-5 text-ink-400" />
            </Link>
          </Karte>

          <Karte titel="Merkliste" aktion={<Link to="/merkliste" className="text-sm font-bold text-brand-600">Alle {gemerktAnzahl}</Link>}>
            {gemerkt.length ? (
              <ul className="space-y-3">
                {gemerkt.map((f) => f && (
                  <li key={f.id}>
                    <Link to={`/fahrzeug/${f.id}`} className="flex items-center gap-3 rounded-2xl p-1.5 transition hover:bg-ink-50">
                      <FahrzeugBild src={f.bilder[0]} alt={f.titel} label={f.marke} className="h-12 w-[72px] shrink-0 rounded-xl" />
                      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{f.marke} {f.modell}</span><span className="price text-sm">{euro(f.preis)}</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className="flex items-center gap-2 text-sm text-ink-500"><Heart className="size-4" />Noch nichts gemerkt. Tippe in der Börse auf das Herz.</p>}
          </Karte>
        </div>
      </div>

      <Karte className="mt-6" titel="Meine Inserate" aktion={<Link to="/konto/inserate" className="text-sm font-bold text-brand-600">Verwalten</Link>}>
        {inserate.length ? (
          <ul className="grid gap-4 md:grid-cols-3">
            {inserate.map((f) => (
              <li key={f.id} className="rounded-2xl border border-ink-100 p-4">
                <div className="flex items-center gap-3">
                  <FahrzeugBild src={f.bilder[0]} alt={f.titel} label={f.marke} className="h-14 w-20 shrink-0 rounded-xl" />
                  <div className="min-w-0"><p className="truncate font-bold">{f.marke} {f.modell}</p><p className="price text-base">{euro(f.preis)}</p></div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <InseratStatusBadge status={f.status} />
                  <span className="flex items-center gap-3 text-xs text-ink-500"><span className="flex items-center gap-1"><Eye className="size-3.5" />{f.aufrufe}</span><span className="flex items-center gap-1"><Heart className="size-3.5" />{f.merkungen}</span><span className="flex items-center gap-1"><MessageSquare className="size-3.5" />{f.anfragen}</span></span>
                </div>
              </li>
            ))}
          </ul>
        ) : <Leer icon={<CarFront className="size-6" />} titel="Noch kein Inserat" text="Privat inserieren ist kostenlos." aktion={<Button to="/inserieren">Inserat erstellen</Button>} />}
      </Karte>
    </PortalSeite>
  )
}
