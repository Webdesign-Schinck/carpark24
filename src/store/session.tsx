/* =========================================================
   Demo-Anmeldung. In der Vorschau wechselt man die Rolle per Klick (Rollen-Umschalter).
   Produktiv: echte Anmeldung mit Sitzung/Token, Rollen und Rechte serverseitig geprüft.
   ========================================================= */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { Rolle } from '@/data/types'
import { DEMO } from '@/data/seed'
import { useDb } from '@/api/db'

interface SessionState {
  rolle: Rolle
  nutzerId?: string
}
interface SessionApi extends SessionState {
  anmelden: (nutzerId: string) => void
  alsRolle: (rolle: Rolle) => void
  abmelden: () => void
}

const KEY = 'cp24-session'
const Ctx = createContext<SessionApi | null>(null)

function lade(): SessionState {
  try {
    const s = localStorage.getItem(KEY)
    if (s) return JSON.parse(s)
  } catch {
    /* ignorieren */
  }
  return { rolle: 'besucher' }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>(lade)
  const alleNutzer = useDb((db) => db.nutzer)

  const setze = useCallback((s: SessionState) => {
    setState(s)
    try {
      localStorage.setItem(KEY, JSON.stringify(s))
    } catch {
      /* ignorieren */
    }
  }, [])

  const api = useMemo<SessionApi>(
    () => ({
      ...state,
      anmelden: (nutzerId) => {
        const n = alleNutzer.find((x) => x.id === nutzerId)
        if (n) setze({ rolle: n.rolle, nutzerId })
      },
      alsRolle: (rolle) => {
        if (rolle === 'besucher') return setze({ rolle })
        const id = rolle === 'privat' ? DEMO.privat : rolle === 'haendler' ? DEMO.haendler : DEMO.admin
        setze({ rolle, nutzerId: id })
      },
      abmelden: () => setze({ rolle: 'besucher' }),
    }),
    [state, setze, alleNutzer],
  )
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

/** Aktuelle Sitzung inkl. Nutzer- und Händlerdatensatz */
export function useSession() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useSession außerhalb von SessionProvider')
  const nutzer = useDb((db) => db.nutzer.find((n) => n.id === s.nutzerId))
  const haendler = useDb((db) => (nutzer?.haendlerId ? db.haendler.find((h) => h.id === nutzer.haendlerId) : undefined))
  return {
    ...s,
    nutzer,
    haendler,
    /** Schlüssel für die Merkliste (Gäste teilen sich "gast") */
    merkKey: s.nutzerId ?? 'gast',
    angemeldet: s.rolle !== 'besucher',
  }
}

export const ROLLEN_TEXT: Record<Rolle, string> = { besucher: 'Besucher', privat: 'Verkäufer privat', haendler: 'Händler', admin: 'Admin' }
