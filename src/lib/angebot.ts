import type { Lead } from '@/data/types'

/** Das aktuell offene Angebot eines Leads, falls vorhanden */
export const offenesAngebotVon = (l: Lead) => l.angebote.find((a) => a.status === 'offen')
