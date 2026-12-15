/* H2: Ankauf-Leads. Spezifikation: planung/BAUPLAN.md, Abschnitt H2. */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, X, Clock, Inbox, Gauge, ArrowRight } from 'lucide-react'
import { PortalSeite } from '@/components/layout/Portal'
import { Badge, Button, FahrzeugBild, Leer, Tabs } from '@/components/ui'
import { Tabelle, type Spalte } from '@/components/portal/Tabelle'
import { LeadStatusBadge } from '@/components/portal/StatusBadge'
import { WUNSCH_TEXT } from '@/components/portal/LeadAnsicht'
import { useDb } from '@/api/db'
import { leadsVonHaendler } from '@/api/selectors'
import { entfernungKm, geoVonPlz, leadZurueckInPool, setzeLeadStatus } from '@/api'
import { useSession } from '@/store/session'
import { useToast } from '@/store/toast'
import { euro, ez, relativ, zahl } from '@/lib/format'
import { restzeit, useJetzt } from '@/lib/zeit'
import type { Lead, LeadStatus } from '@/data/types'

type Tab = 'annahme' | 'bearbeitung' | 'abgeschlossen' | 'verloren'
const GRUPPEN: Record<Tab, LeadStatus[]> = {
  annahme: ['zugewiesen'],
  bearbeitung: ['kontaktiert', 'besichtigung', 'angebot'],
  abgeschlossen: ['angekauft', 'vermittelt'],
  verloren: ['verloren'],
}

export default function Leads() {
  const s = useSession()
  const toast = useToast()
  const h = s.haendler!
  const jetzt = useJetzt()
  const leads = useDb((db) => leadsVonHaendler(db, h.id))
  const fristH = useDb((db) => db.einstellungen.annahmeFristStunden)
  const [tab, setTab] = useState<Tab>('annahme')
  const [bearbeitet, setBearbeitet] = useState<string | null>(null)

  const inTab = (t: Tab) => leads.filter((l) => GRUPPEN[t].includes(l.status))
  const zeilen = [...inTab(tab)].sort((a, b) => b.erstelltAm.localeCompare(a.erstelltAm))

  const annehmen = async (l: Lead) => {
    setBearbeitet(l.id)
    await setzeLeadStatus(l.id, 'kontaktiert', s.nutzerId!)
    setBearbeitet(null)
    toast(`Lead ${l.id} angenommen`)
  }
  const ablehnen = async (l: Lead) => {
    setBearbeitet(l.id)
    await leadZurueckInPool(l.id, s.nutzerId!, 'Vom Händler abgelehnt')
    setBearbeitet(null)
    toast('Lead abgelehnt, geht zurück in den Pool', 'info')
  }

  const statusZelle = (l: Lead) => {
    if (l.status !== 'zugewiesen') return <LeadStatusBadge status={l.status} />
    const r = restzeit(new Date(l.zugewiesenAm ?? l.erstelltAm).getTime() + fristH * 3600000, jetzt)
    return <Badge ton={r.dringend ? 'danger' : 'signal'}><Clock className="size-3" />{r.text}</Badge>
  }
  const aktionen = (l: Lead) => l.status === 'zugewiesen' ? (
    <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
      <Button groesse="sm" variante="outline" icon={<X className="size-4" />} disabled={bearbeitet === l.id} onClick={() => ablehnen(l)} aria-label="Ablehnen"><span className="md:max-2xl:sr-only">Ablehnen</span></Button>
      <Button groesse="sm" icon={<Check className="size-4" />} laedt={bearbeitet === l.id} onClick={() => annehmen(l)}>Annehmen</Button>
    </div>
  ) : <Button to={`/portal/leads/${l.id}`} groesse="sm" variante="outline" iconRechts={<ArrowRight className="size-4" />}>Öffnen</Button>

  const spalten: Spalte<Lead>[] = [
    {
      key: 'fahrzeug', kopf: 'Fahrzeug', sort: (l) => `${l.fahrzeug.marke} ${l.fahrzeug.modell}`,
      render: (l) => (
        <div>
        <Link to={`/portal/leads/${l.id}`} className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
          <FahrzeugBild src={l.fahrzeug.bilder[0]} alt={l.fahrzeug.modell} label={l.fahrzeug.marke} className="hidden h-14 w-20 shrink-0 rounded-xl sm:block" />
          <span className="min-w-0 sm:min-w-[190px]">
            <span className="block font-bold whitespace-nowrap">{l.fahrzeug.marke} {l.fahrzeug.modell}</span>
            <span className="flex flex-wrap gap-x-2.5 text-xs text-ink-500 sm:whitespace-nowrap"><span>EZ {ez(l.fahrzeug.erstzulassung)}</span><span className="flex items-center gap-1"><Gauge className="size-3" />{zahl(l.fahrzeug.kilometer)} km</span><span>{l.id}</span><span>{relativ(l.erstelltAm)}</span></span>
            <span className="price mt-1 block text-sm whitespace-nowrap md:hidden">{euro(l.schaetzung.min)} bis {euro(l.schaetzung.max)}</span>
          </span>
        </Link>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 md:hidden">{statusZelle(l)}{aktionen(l)}</div>
        </div>
      ),
    },
    { key: 'ort', kopf: 'Standort und Wunsch', nurDesktop: true, sort: (l) => entfernungKm(geoVonPlz(l.verkaeufer.plz), [h.lat, h.lng]), render: (l) => <><span className="font-semibold">{l.verkaeufer.ort}</span><span className="block text-xs text-ink-500">{entfernungKm(geoVonPlz(l.verkaeufer.plz), [h.lat, h.lng])} km entfernt</span><span className="mt-1 block"><Badge ton="brand">{WUNSCH_TEXT[l.wunsch]}</Badge></span></> },
    { key: 'wert', kopf: 'Schätzung', rechts: true, nurDesktop: true, sort: (l) => l.schaetzung.max, render: (l) => <span className="price text-base whitespace-nowrap">{euro(l.schaetzung.min)} bis {euro(l.schaetzung.max)}</span> },
    { key: 'status', kopf: tab === 'annahme' ? 'Annahmefrist' : 'Status', nurDesktop: true, render: (l) => statusZelle(l) },
    { key: 'aktion', kopf: '', rechts: true, nurDesktop: true, render: (l) => aktionen(l) },
  ]

  return (
    <PortalSeite titel="Ankauf-Leads" untertitel={`${h.firma}, ${leads.length} Anfragen insgesamt`}>
      <Tabs<Tab> className="mb-5 w-fit max-w-full" aktiv={tab} onChange={setTab} tabs={[
        { wert: 'annahme', label: 'Zur Annahme', anzahl: inTab('annahme').length },
        { wert: 'bearbeitung', label: 'In Bearbeitung', anzahl: inTab('bearbeitung').length },
        { wert: 'abgeschlossen', label: 'Abgeschlossen', anzahl: inTab('abgeschlossen').length },
        { wert: 'verloren', label: 'Verloren', anzahl: inTab('verloren').length },
      ]} />
      <Tabelle<Lead>
        key={tab}
        zeilen={zeilen} spalten={spalten} zeilenId={(l) => l.id} zeilenLink={(l) => `/portal/leads/${l.id}`}
        suchtext={(l) => `${l.id} ${l.fahrzeug.marke} ${l.fahrzeug.modell} ${l.verkaeufer.name} ${l.verkaeufer.ort}`}
        leer={<Leer icon={<Inbox className="size-6" />} titel={tab === 'annahme' ? 'Alles erledigt' : 'Nichts in dieser Ansicht'} text={tab === 'annahme' ? 'Neue Verkaufsanfragen aus deinem Gebiet erscheinen hier automatisch.' : 'Sobald Leads in diesen Status kommen, siehst du sie hier.'} />}
      />
    </PortalSeite>
  )
}
