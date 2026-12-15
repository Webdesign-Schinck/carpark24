/* K4: Meine Inserate im Verkäuferkonto. Spezifikation: planung/BAUPLAN.md, Abschnitt K4. */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CarFront, Eye, Heart, MessageSquare, Pause, Pencil, Play, Plus, Rocket, Tag, Sparkles } from 'lucide-react'
import { PortalSeite } from '@/components/layout/Portal'
import { Button, FahrzeugBild, Leer, Modal, Tabs } from '@/components/ui'
import { InseratStatusBadge } from '@/components/portal/StatusBadge'
import { useDb } from '@/api/db'
import { aktualisiereFahrzeug } from '@/api'
import { useSession } from '@/store/session'
import { useToast } from '@/store/toast'
import { euro, relativ, zahl } from '@/lib/format'
import type { Fahrzeug, InseratStatus, Promotion } from '@/data/types'

type Tab = 'alle' | 'aktiv' | 'entwurf' | 'pruefung' | 'verkauft'
const TABS: { wert: Tab; label: string; passt: (s: InseratStatus) => boolean }[] = [
  { wert: 'alle', label: 'Alle', passt: () => true },
  { wert: 'aktiv', label: 'Aktiv', passt: (s) => s === 'aktiv' || s === 'reserviert' },
  { wert: 'entwurf', label: 'Entwurf', passt: (s) => s === 'entwurf' },
  { wert: 'pruefung', label: 'In Prüfung', passt: (s) => s === 'pruefung' || s === 'abgelehnt' },
  { wert: 'verkauft', label: 'Verkauft', passt: (s) => s === 'verkauft' || s === 'abgelaufen' },
]

export default function Inserate() {
  const s = useSession()
  const toast = useToast()
  const [tab, setTab] = useState<Tab>('alle')
  const [boost, setBoost] = useState<Fahrzeug | null>(null)
  const [wahl, setWahl] = useState<Promotion>('top')
  const [laedt, setLaedt] = useState(false)
  const pakete = useDb((db) => db.pakete.filter((p) => p.zielgruppe === 'privat'))
  const liste = useDb((db) => db.fahrzeuge.filter((f) => f.anbieterTyp === 'privat' && f.anbieterId === s.nutzerId).sort((a, b) => b.erstelltAm.localeCompare(a.erstelltAm)))

  const aktuell = TABS.find((t) => t.wert === tab)!
  const sichtbar = liste.filter((f) => aktuell.passt(f.status))
  const nutzerId = s.nutzerId!

  const setze = async (f: Fahrzeug, status: InseratStatus, text: string) => {
    await aktualisiereFahrzeug(f.id, { status }, nutzerId)
    toast(text)
  }

  const buche = async () => {
    if (!boost) return
    setLaedt(true)
    const tage = wahl === 'top' ? 14 : wahl === 'highlight' ? 14 : 1
    await aktualisiereFahrzeug(boost.id, { promotion: wahl, promotionBis: new Date(Date.now() + tage * 86400000).toISOString() }, nutzerId)
    setLaedt(false)
    toast(`${PROMO[wahl].titel} gebucht (in der Vorschau ohne Zahlung)`)
    setBoost(null)
  }

  return (
    <PortalSeite titel="Meine Inserate" untertitel={`${liste.length} ${liste.length === 1 ? 'Inserat' : 'Inserate'}`} aktionen={<Button to="/inserieren" magnetisch icon={<Plus className="size-4" />}>Neues Inserat</Button>}>
      <Tabs className="mb-6" aktiv={tab} onChange={setTab} tabs={TABS.map((t) => ({ wert: t.wert, label: t.label, anzahl: liste.filter((f) => t.passt(f.status)).length }))} />

      {sichtbar.length ? (
        <ul className="space-y-4">
          {sichtbar.map((f) => {
            const aktivPromo = f.promotion && f.promotionBis && new Date(f.promotionBis) > new Date()
            return (
              <li key={f.id} className="card-light p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row">
                  <Link to={`/fahrzeug/${f.id}`} className="shrink-0"><FahrzeugBild src={f.bilder[0]} alt={f.titel} label={`${f.marke} ${f.modell}`} className="aspect-[3/2] w-full rounded-2xl sm:h-28 sm:w-44" /></Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link to={`/fahrzeug/${f.id}`} className="h-card text-lg hover:underline">{f.marke} {f.modell}</Link>
                      <InseratStatusBadge status={f.status} />
                      {aktivPromo && <span className="inline-flex items-center gap-1 rounded-full bg-signal-100 px-2.5 py-1 text-xs font-bold text-ink-900"><Sparkles className="size-3" />{PROMO[f.promotion!].titel}</span>}
                    </div>
                    <p className="mt-0.5 truncate text-sm text-ink-500">{f.titel}, erstellt {relativ(f.erstelltAm)}</p>
                    <p className="price mt-2 text-2xl">{euro(f.preis)}</p>
                    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-500">
                      <span className="flex items-center gap-1.5"><Eye className="size-4" />{zahl(f.aufrufe)} Aufrufe</span>
                      <span className="flex items-center gap-1.5"><Heart className="size-4" />{f.merkungen} gemerkt</span>
                      <span className="flex items-center gap-1.5"><MessageSquare className="size-4" />{f.anfragen} Anfragen</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-ink-100 pt-4">
                  <Button variante="outline" groesse="sm" icon={<Pencil className="size-4" />} to={`/inserieren?id=${f.id}`}>Bearbeiten</Button>
                  {f.status === 'aktiv' && <Button variante="outline" groesse="sm" icon={<Pause className="size-4" />} onClick={() => setze(f, 'entwurf', 'Inserat pausiert')}>Pausieren</Button>}
                  {f.status === 'entwurf' && <Button variante="outline" groesse="sm" icon={<Play className="size-4" />} onClick={() => setze(f, 'pruefung', 'Inserat zur Prüfung eingereicht')}>Veröffentlichen</Button>}
                  {(f.status === 'aktiv' || f.status === 'reserviert') && <Button variante="outline" groesse="sm" icon={<Tag className="size-4" />} onClick={() => setze(f, 'verkauft', 'Als verkauft markiert, glückwunsch!')}>Als verkauft markieren</Button>}
                  {f.status === 'aktiv' && <Button groesse="sm" icon={<Rocket className="size-4" />} onClick={() => { setBoost(f); setWahl('top') }}>Top-Inserat buchen</Button>}
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <Leer icon={<CarFront className="size-6" />} titel="Hier ist noch nichts" text={tab === 'alle' ? 'Privat inserieren ist kostenlos.' : 'In dieser Ansicht gibt es keine Inserate.'} aktion={<Button to="/inserieren">Inserat erstellen</Button>} />
      )}

      <Modal offen={!!boost} onClose={() => setBoost(null)} titel="Mehr Aufmerksamkeit für dein Inserat"
        fuss={<><Button variante="ghost" onClick={() => setBoost(null)}>Abbrechen</Button><Button laedt={laedt} onClick={buche}>Jetzt buchen</Button></>}>
        <div className="space-y-3">
          {(['top', 'highlight', 'hochschieben'] as Promotion[]).map((p) => {
            const paket = pakete.find((x) => x.id === PROMO[p].paket)
            return (
              <button key={p} onClick={() => setWahl(p)} className={`flex w-full items-center justify-between gap-4 rounded-2xl border-2 p-4 text-left transition ${wahl === p ? 'border-brand-500 bg-brand-50' : 'border-ink-100 hover:border-ink-300'}`}>
                <span><span className="block font-bold">{PROMO[p].titel}</span><span className="text-sm text-ink-500">{PROMO[p].text}</span></span>
                <span className="price shrink-0 text-xl">{paket ? euro(paket.preis) : euro(PROMO[p].preis)}</span>
              </button>
            )
          })}
          <p className="text-xs text-ink-500">Hinweis: In dieser Vorschau wird nichts abgebucht.</p>
        </div>
      </Modal>
    </PortalSeite>
  )
}

const PROMO: Record<Promotion, { titel: string; text: string; paket: string; preis: number }> = {
  top: { titel: 'Top-Inserat', text: '14 Tage ganz oben in der Börse, mit Top-Siegel', paket: 'p-top', preis: 9.9 },
  highlight: { titel: 'Highlight', text: '14 Tage farbig hervorgehoben in den Ergebnissen', paket: 'p-highlight', preis: 4.9 },
  hochschieben: { titel: 'Hochschieben', text: 'Einmalig an die erste Stelle der Liste', paket: 'p-hoch', preis: 1.9 },
}
