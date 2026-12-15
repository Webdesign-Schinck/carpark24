/* =========================================================
   Demo-Datenbank im Browser.
   - Lesen in Komponenten: useDb(db => ...)  (reaktiv, sofort)
   - Schreiben nur über die Funktionen in src/api/index.ts
   Später wird diese Datei durch echte HTTP-Aufrufe ersetzt (siehe planung/ARCHITEKTUR.md).
   ========================================================= */
import { useSyncExternalStore, useRef } from 'react'
import type { Datenbank } from '@/data/types'
import { DB_VERSION, erzeugeDatenbank } from '@/data/seed'

const KEY = 'cp24-db'
let cache: Datenbank | null = null
const hoerer = new Set<() => void>()

function laden(): Datenbank {
  try {
    const roh = localStorage.getItem(KEY)
    if (roh) {
      const db = JSON.parse(roh) as Datenbank
      if (db.version === DB_VERSION) return db
    }
  } catch {
    /* Speicher nicht verfügbar oder kaputt: neu erzeugen */
  }
  const neu = erzeugeDatenbank()
  speichern(neu)
  return neu
}

function speichern(db: Datenbank) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
  } catch {
    /* Privatmodus o. Ä.: Demo läuft dann nur im Speicher */
  }
}

export function getDb(): Datenbank {
  if (!cache) cache = laden()
  return cache
}

/** Unveränderlich ändern: fn bekommt eine Kopie, das Ergebnis wird gespeichert und alle Ansichten aktualisiert. */
export function mutate(fn: (db: Datenbank) => void) {
  const kopie = structuredClone(getDb())
  fn(kopie)
  cache = kopie
  speichern(kopie)
  hoerer.forEach((h) => h())
}

/** Demo auf Ausgangszustand zurücksetzen */
export function resetDb() {
  cache = erzeugeDatenbank()
  speichern(cache)
  hoerer.forEach((h) => h())
}

function subscribe(h: () => void) {
  hoerer.add(h)
  return () => hoerer.delete(h)
}

/**
 * Reaktiver Lesezugriff. Der Selektor darf neue Arrays/Objekte zurückgeben,
 * das Ergebnis wird pro Datenbankstand zwischengespeichert.
 */
export function useDb<T>(selector: (db: Datenbank) => T): T {
  const ref = useRef<{ db: Datenbank | null; wert: T | undefined; sel: typeof selector | null }>({ db: null, wert: undefined, sel: null })
  const snapshot = () => {
    const db = getDb()
    if (ref.current.db !== db || ref.current.sel !== selector) {
      ref.current = { db, wert: selector(db), sel: selector }
    }
    return ref.current.wert as T
  }
  return useSyncExternalStore(subscribe, snapshot, snapshot)
}

/** Simulierte Netzwerk-Verzögerung, damit Ladezustände sichtbar werden */
export const warte = (ms = 350) => new Promise((r) => setTimeout(r, ms))

export const neueId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`
export const jetzt = () => new Date().toISOString()
