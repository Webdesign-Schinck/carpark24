/* Chat-Ansicht für Nachrichten: Liste links, Verlauf rechts, Eingabe unten.
   Genutzt von K5 (Verkäuferkonto) und H6 (Händlerportal). */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Car, FileText, MessagesSquare, Send } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useDb } from '@/api/db'
import { fahrzeugById, nutzerById, haendlerById } from '@/api/selectors'
import { markiereGelesen, sendeNachricht } from '@/api'
import { relativ, uhrzeit, datum } from '@/lib/format'
import { Avatar, Leer } from '@/components/ui'
import type { Konversation } from '@/data/types'

const letzte = (k: Konversation) => k.nachrichten.at(-1)

export function Postfach({ nutzerId, leadLink }: { nutzerId: string; leadLink: (leadId: string) => string }) {
  const alle = useDb((db) => db.konversationen.filter((k) => k.teilnehmer.includes(nutzerId)))
  const liste = useMemo(() => [...alle].sort((a, b) => (letzte(b)?.zeit ?? '').localeCompare(letzte(a)?.zeit ?? '')), [alle])
  const [aktivId, setAktivId] = useState<string | null>(null)
  const [mobilThread, setMobilThread] = useState(false)
  const [text, setText] = useState('')
  const endeRef = useRef<HTMLDivElement>(null)

  /* Auf großen Bildschirmen immer eine Unterhaltung offen haben */
  useEffect(() => {
    if (!aktivId && liste[0] && window.matchMedia('(min-width: 1024px)').matches) setAktivId(liste[0].id)
  }, [liste, aktivId])

  const aktiv = liste.find((k) => k.id === aktivId)
  const anzahlAktiv = aktiv?.nachrichten.length ?? 0
  const ungelesenAktiv = aktiv ? aktiv.nachrichten.filter((m) => m.vonId !== nutzerId && !m.gelesen).length : 0

  useEffect(() => {
    if (aktiv && ungelesenAktiv > 0) markiereGelesen(aktiv.id, nutzerId)
  }, [aktiv?.id, ungelesenAktiv]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { endeRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [aktivId, anzahlAktiv])

  const sende = async () => {
    if (!aktiv || !text.trim()) return
    const t = text.trim()
    setText('')
    await sendeNachricht(aktiv.id, nutzerId, t)
  }

  if (liste.length === 0)
    return <Leer icon={<MessagesSquare className="size-6" />} titel="Noch keine Nachrichten" text="Sobald du jemandem schreibst oder jemand dir, erscheint die Unterhaltung hier." />

  return (
    <div className="card-light grid h-[calc(100vh-13rem)] min-h-[520px] overflow-hidden lg:grid-cols-[340px_minmax(0,1fr)]">
      {/* Liste */}
      <div className={cn('flex min-h-0 flex-col border-ink-100 lg:border-r', mobilThread && 'max-lg:hidden')}>
        <div className="border-b border-ink-100 px-5 py-4"><h2 className="h-card text-lg">Unterhaltungen</h2></div>
        <ul className="min-h-0 flex-1 divide-y divide-ink-100 overflow-y-auto">
          {liste.map((k) => (
            <KonvZeile key={k.id} k={k} nutzerId={nutzerId} aktiv={k.id === aktivId} onClick={() => { setAktivId(k.id); setMobilThread(true) }} />
          ))}
        </ul>
      </div>

      {/* Verlauf */}
      <div className={cn('flex min-h-0 flex-col', !mobilThread && 'max-lg:hidden')}>
        {aktiv ? (
          <>
            <Kopf k={aktiv} nutzerId={nutzerId} leadLink={leadLink} onZurueck={() => setMobilThread(false)} />
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-ink-50/60 p-4 sm:p-6">
              {aktiv.nachrichten.map((m, i) => {
                const eigen = m.vonId === nutzerId
                const neuerTag = i === 0 || datum(aktiv.nachrichten[i - 1]!.zeit) !== datum(m.zeit)
                return (
                  <div key={m.id}>
                    {neuerTag && <p className="my-3 text-center text-xs font-bold text-ink-400">{datum(m.zeit)}</p>}
                    <div className={cn('flex', eigen ? 'justify-end' : 'justify-start')}>
                      <div className={cn('max-w-[82%] rounded-2xl px-4 py-2.5 text-[0.92rem] leading-relaxed sm:max-w-[70%]', eigen ? 'rounded-br-md bg-brand-500 text-white' : 'rounded-bl-md bg-white text-ink-900 ring-1 ring-ink-100')}>
                        <p className="whitespace-pre-line">{m.text}</p>
                        <p className={cn('mt-1 text-right text-[0.68rem]', eigen ? 'text-white/70' : 'text-ink-400')}>{uhrzeit(m.zeit)}</p>
                      </div>
                    </div>
                  </div>
                )
              })}
              <div ref={endeRef} />
            </div>
            <form onSubmit={(e) => { e.preventDefault(); sende() }} className="flex items-end gap-2 border-t border-ink-100 p-3 sm:p-4">
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows={1} placeholder="Nachricht schreiben" aria-label="Nachricht"
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sende() } }}
                className="max-h-32 min-h-11 flex-1 resize-none rounded-2xl border border-ink-200 px-4 py-2.5 text-[0.95rem] outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15" />
              <button type="submit" disabled={!text.trim()} aria-label="Senden" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white transition hover:bg-brand-600 active:scale-95 disabled:opacity-40"><Send className="size-5" /></button>
            </form>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center p-8 text-center text-ink-500">Wähle links eine Unterhaltung.</div>
        )}
      </div>
    </div>
  )
}

function useGegenueber({ k, nutzerId }: { k: Konversation; nutzerId: string }) {
  const andere = k.teilnehmer.find((t) => t !== nutzerId)
  return useDb((db) => {
    const n = nutzerById(db, andere)
    const h = n?.haendlerId ? haendlerById(db, n.haendlerId) : undefined
    return { name: h?.firma ?? (n ? `${n.vorname} ${n.nachname}` : 'Unbekannt'), farbe: h?.farbe ?? n?.avatarFarbe }
  })
}

function KonvZeile({ k, nutzerId, aktiv, onClick }: { k: Konversation; nutzerId: string; aktiv: boolean; onClick: () => void }) {
  const g = useGegenueber({ k, nutzerId })
  const l = letzte(k)
  const ungelesen = k.nachrichten.filter((m) => m.vonId !== nutzerId && !m.gelesen).length
  return (
    <li>
      <button onClick={onClick} className={cn('flex w-full items-start gap-3 px-5 py-4 text-left transition hover:bg-ink-50', aktiv && 'bg-brand-50/70')}>
        <Avatar name={g.name} farbe={g.farbe} groesse={42} />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span className={cn('truncate text-sm', ungelesen ? 'font-extrabold' : 'font-bold')}>{g.name}</span>
            {l && <span className="shrink-0 text-[0.7rem] text-ink-400">{relativ(l.zeit)}</span>}
          </span>
          <span className="block truncate text-xs font-semibold text-brand-700">{k.betreff}</span>
          <span className="mt-0.5 flex items-center justify-between gap-2">
            <span className={cn('truncate text-sm', ungelesen ? 'font-semibold text-ink-900' : 'text-ink-500')}>{l?.vonId === nutzerId && 'Du: '}{l?.text}</span>
            {ungelesen > 0 && <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-500 text-[0.68rem] font-bold text-white">{ungelesen}</span>}
          </span>
        </span>
      </button>
    </li>
  )
}

function Kopf({ k, nutzerId, leadLink, onZurueck }: { k: Konversation; nutzerId: string; leadLink: (id: string) => string; onZurueck: () => void }) {
  const g = useGegenueber({ k, nutzerId })
  const fz = useDb((db) => (k.fahrzeugId ? fahrzeugById(db, k.fahrzeugId) : undefined))
  return (
    <div className="flex items-center gap-3 border-b border-ink-100 px-4 py-3 sm:px-6">
      <button onClick={onZurueck} aria-label="Zurück zur Liste" className="flex size-9 items-center justify-center rounded-full hover:bg-ink-100 lg:hidden"><ArrowLeft className="size-5" /></button>
      <Avatar name={g.name} farbe={g.farbe} groesse={40} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold">{g.name}</p>
        <p className="truncate text-xs text-ink-500">{k.betreff}</p>
      </div>
      {fz && <Link to={`/fahrzeug/${fz.id}`} className="hidden items-center gap-1.5 rounded-full bg-ink-100 px-3 py-1.5 text-xs font-bold hover:bg-ink-200 sm:flex"><Car className="size-3.5" />Inserat</Link>}
      {k.leadId && <Link to={leadLink(k.leadId)} className="flex items-center gap-1.5 rounded-full bg-ink-100 px-3 py-1.5 text-xs font-bold hover:bg-ink-200"><FileText className="size-3.5" />{k.leadId}</Link>}
    </div>
  )
}
