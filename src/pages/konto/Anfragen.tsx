/* K2: Verkaufsanfragen des Verkäufers. Spezifikation: planung/BAUPLAN.md, Abschnitt K2. */
import { Link } from 'react-router-dom'
import { FileText, MapPin, Plus, Euro } from 'lucide-react'
import { PortalSeite } from '@/components/layout/Portal'
import { Badge, Button, FahrzeugBild, Leer } from '@/components/ui'
import { LeadStatusBadge, LeadStepper } from '@/components/portal/StatusBadge'
import { WUNSCH_TEXT } from '@/components/portal/LeadAnsicht'
import { useDb } from '@/api/db'
import { haendlerById } from '@/api/selectors'
import { useSession } from '@/store/session'
import { euro, ez, relativ, zahl } from '@/lib/format'
import type { Lead } from '@/data/types'

function Zeile({ l }: { l: Lead }) {
  const h = useDb((db) => haendlerById(db, l.haendlerId))
  const offen = l.angebote.find((a) => a.status === 'offen')
  return (
    <li>
      <Link to={`/konto/anfragen/${l.id}`} className="card-light group block p-5 transition hover:-translate-y-0.5 hover:shadow-[0_20px_40px_-24px_rgb(12_14_18/0.35)] sm:p-6">
        <div className="flex flex-wrap items-start gap-4">
          <FahrzeugBild src={l.fahrzeug.bilder[0]} alt={l.fahrzeug.modell} label={l.fahrzeug.marke} className="h-20 w-28 shrink-0 rounded-2xl" />
          <div className="min-w-0 flex-1 basis-56">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="h-card text-xl group-hover:underline">{l.fahrzeug.marke} {l.fahrzeug.modell}</h2>
              <LeadStatusBadge status={l.status} />
              {offen && <Badge ton="signal"><Euro className="size-3" />Angebot wartet</Badge>}
            </div>
            <p className="mt-1 text-sm text-ink-500">{l.id} · EZ {ez(l.fahrzeug.erstzulassung)} · {zahl(l.fahrzeug.kilometer)} km · eingegangen {relativ(l.erstelltAm)}</p>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-ink-500"><Badge ton="brand">{WUNSCH_TEXT[l.wunsch]}</Badge>{h && <span className="flex items-center gap-1"><MapPin className="size-3.5" />{h.firma}</span>}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-ink-500">{l.ankaufpreis ? 'Ankaufpreis' : offen ? 'Angebot' : 'Schätzung'}</p>
            <p className="price text-xl">{l.ankaufpreis ? euro(l.ankaufpreis) : offen ? euro(offen.betrag) : `${euro(l.schaetzung.min)} bis ${euro(l.schaetzung.max)}`}</p>
          </div>
        </div>
        <div className="mt-6"><LeadStepper status={l.status} /></div>
      </Link>
    </li>
  )
}

export default function Anfragen() {
  const s = useSession()
  const leads = useDb((db) => db.leads.filter((l) => l.verkaeufer.nutzerId === s.nutzerId).sort((a, b) => b.erstelltAm.localeCompare(a.erstelltAm)))
  return (
    <PortalSeite titel="Verkaufsanfragen" untertitel={`${leads.length} ${leads.length === 1 ? 'Anfrage' : 'Anfragen'}`} aktionen={<Button to="/verkaufen" icon={<Plus className="size-4" />}>Neues Auto verkaufen</Button>}>
      {leads.length ? <ul className="space-y-4">{leads.map((l) => <Zeile key={l.id} l={l} />)}</ul> : <Leer icon={<FileText className="size-6" />} titel="Noch keine Verkaufsanfrage" text="Lass dein Auto kostenlos bewerten und erhalte Angebote von Händlern." aktion={<Button to="/verkaufen">Auto bewerten</Button>} />}
    </PortalSeite>
  )
}
