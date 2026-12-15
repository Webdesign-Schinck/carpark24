/* Status von Leads und Inseraten als Badge, dazu der Status-Stepper für Verkaufsanfragen. */
import { Check, X } from 'lucide-react'
import type { InseratStatus, LeadStatus } from '@/data/types'
import { cn } from '@/lib/cn'
import { Badge } from '@/components/ui'
import { leadStatusText } from '@/api'

type Ton = 'neutral' | 'brand' | 'signal' | 'success' | 'danger' | 'info' | 'dark'

const LEAD_TON: Record<LeadStatus, Ton> = {
  neu: 'brand', zugewiesen: 'info', kontaktiert: 'neutral', besichtigung: 'neutral', angebot: 'signal', angekauft: 'success', vermittelt: 'success', verloren: 'danger',
}
export function LeadStatusBadge({ status, className }: { status: LeadStatus; className?: string }) {
  return <Badge ton={LEAD_TON[status]} punkt className={className}>{leadStatusText(status)}</Badge>
}

const INSERAT_TON: Record<InseratStatus, { ton: Ton; text: string }> = {
  aktiv: { ton: 'success', text: 'Aktiv' },
  entwurf: { ton: 'neutral', text: 'Entwurf' },
  pruefung: { ton: 'signal', text: 'In Prüfung' },
  reserviert: { ton: 'info', text: 'Reserviert' },
  verkauft: { ton: 'dark', text: 'Verkauft' },
  abgelaufen: { ton: 'neutral', text: 'Abgelaufen' },
  abgelehnt: { ton: 'danger', text: 'Abgelehnt' },
}
export function InseratStatusBadge({ status, className }: { status: InseratStatus; className?: string }) {
  const t = INSERAT_TON[status]
  return <Badge ton={t.ton} punkt className={className}>{t.text}</Badge>
}

/* ---------- Stepper: Eingang, Kontakt, Besichtigung, Angebot, Verkauft ---------- */
export const STEPPER_SCHRITTE: { label: string; status: LeadStatus }[] = [
  { label: 'Eingang', status: 'zugewiesen' },
  { label: 'Kontakt', status: 'kontaktiert' },
  { label: 'Besichtigung', status: 'besichtigung' },
  { label: 'Angebot', status: 'angebot' },
  { label: 'Verkauft', status: 'angekauft' },
]
export function stepIndex(status: LeadStatus) {
  switch (status) {
    case 'neu': case 'zugewiesen': return 0
    case 'kontaktiert': return 1
    case 'besichtigung': return 2
    case 'angebot': return 3
    case 'angekauft': case 'vermittelt': return 4
    default: return -1
  }
}

export function LeadStepper({ status, onSelect, kompakt, dunkel }: { status: LeadStatus; onSelect?: (s: LeadStatus) => void; kompakt?: boolean; dunkel?: boolean }) {
  const aktiv = stepIndex(status)
  const verloren = status === 'verloren'
  return (
    <ol className="flex w-full items-start">
      {STEPPER_SCHRITTE.map((st, i) => {
        const fertig = !verloren && (i < aktiv || (i === aktiv && aktiv === 4))
        const jetzt = !verloren && i === aktiv && aktiv !== 4
        const inhalt = (
          <>
            <span className={cn('flex shrink-0 items-center justify-center rounded-full font-extrabold transition', kompakt ? 'size-6 text-[0.65rem]' : 'size-8 text-xs',
              fertig ? 'bg-success-500 text-white' : jetzt ? 'bg-brand-500 text-white ring-4 ring-brand-500/20' : verloren && i === 0 ? 'bg-danger-500 text-white' : dunkel ? 'bg-white/10 text-white/50' : 'bg-ink-100 text-ink-400')}>
              {fertig ? <Check className={kompakt ? 'size-3' : 'size-4'} /> : verloren && i === 0 ? <X className="size-4" /> : i + 1}
            </span>
            <span className={cn('mt-1.5 text-center font-semibold', kompakt ? 'text-[0.62rem]' : 'text-xs', jetzt ? (dunkel ? 'text-white' : 'text-ink-900') : dunkel ? 'text-white/50' : 'text-ink-500')}>{st.label}</span>
          </>
        )
        return (
          <li key={st.label} className="relative flex flex-1 flex-col items-center">
            {i > 0 && <span className={cn('absolute top-[calc(0.75rem-1px)] right-1/2 h-0.5 w-full', kompakt && 'top-[11px]', i <= aktiv && !verloren ? 'bg-success-500' : dunkel ? 'bg-white/10' : 'bg-ink-100')} />}
            {onSelect ? <button type="button" onClick={() => onSelect(st.status)} className="group relative flex flex-col items-center" title={`Status "${st.label}" setzen`}>{inhalt}</button> : <div className="relative flex flex-col items-center">{inhalt}</div>}
          </li>
        )
      })}
    </ol>
  )
}
