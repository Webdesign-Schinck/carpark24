/* Große Angebotskarte für das Verkäuferkonto: Betrag, Gültigkeit mit Countdown, Nachricht, Annehmen und Ablehnen. */
import { useState } from 'react'
import { Check, Clock, X } from 'lucide-react'
import type { Angebot, Lead } from '@/data/types'
import { useDb } from '@/api/db'
import { haendlerById } from '@/api/selectors'
import { beantworteAngebot } from '@/api'
import { Button, HaendlerBadge } from '@/components/ui'
import { CountUp } from '@/components/motion'
import { useToast } from '@/store/toast'
import { euro, datumZeit } from '@/lib/format'
import { restzeit, useJetzt } from '@/lib/zeit'

export function AngebotKarte({ lead, angebot, kompakt }: { lead: Lead; angebot: Angebot; kompakt?: boolean }) {
  const toast = useToast()
  const jetzt = useJetzt()
  const h = useDb((db) => haendlerById(db, angebot.haendlerId))
  const [laedt, setLaedt] = useState<'ja' | 'nein' | null>(null)
  const r = restzeit(new Date(angebot.gueltigBis).getTime(), jetzt)

  const antwort = async (annehmen: boolean) => {
    setLaedt(annehmen ? 'ja' : 'nein')
    await beantworteAngebot(lead.id, angebot.id, annehmen)
    setLaedt(null)
    toast(annehmen ? 'Angebot angenommen. Der Händler meldet sich zur Übergabe.' : 'Angebot abgelehnt', annehmen ? 'erfolg' : 'info')
  }

  return (
    <div className="relative overflow-hidden rounded-xl3 bg-gradient-to-br from-brand-600 to-brand-700 p-6 text-white shadow-[0_30px_60px_-30px_rgb(47_107_255/0.6)] sm:p-8">
      <div className="absolute -top-20 -right-16 size-64 rounded-full bg-white/10 blur-2xl" />
      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[0.7rem] font-bold tracking-[0.2em] text-white/70 uppercase">Verbindliches Angebot</p>
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${r.dringend ? 'bg-danger-500 text-white' : 'bg-white/15'}`}><Clock className="size-3.5" />{r.text}</span>
        </div>
        <p className="price mt-3 text-5xl sm:text-6xl"><CountUp wert={angebot.betrag} format={(v) => euro(Math.round(v))} /></p>
        <p className="mt-1 text-sm text-white/75">für deinen {lead.fahrzeug.marke} {lead.fahrzeug.modell}, gültig bis {datumZeit(angebot.gueltigBis)}</p>
        {h && (
          <div className="mt-5 flex items-center gap-3 rounded-2xl bg-white/10 p-3">
            <HaendlerBadge kuerzel={h.kuerzel} farbe={h.farbe} groesse={40} />
            <div className="min-w-0"><p className="truncate font-bold">{h.firma}</p><p className="text-xs text-white/70">{h.ort}</p></div>
          </div>
        )}
        {!kompakt && angebot.nachricht && <p className="mt-4 rounded-2xl bg-white/10 p-4 text-sm leading-relaxed text-white/90">"{angebot.nachricht}"</p>}
        <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
          <Button variante="light" groesse="lg" block icon={<Check className="size-5" />} laedt={laedt === 'ja'} disabled={r.abgelaufen || !!laedt} onClick={() => antwort(true)}>Annehmen</Button>
          <Button variante="outline-dark" groesse="lg" block icon={<X className="size-5" />} laedt={laedt === 'nein'} disabled={!!laedt} onClick={() => antwort(false)}>Ablehnen</Button>
        </div>
      </div>
    </div>
  )
}
