/* =========================================================
   Demo-Preisschätzung für den Ankauf-Funnel.
   Bewusst einfach: Basiswert je Modell, Abzüge für Alter, Kilometer, Zustand.
   In Produktion ersetzt durch eine echte Bewertungs-API (z. B. DAT oder Schwacke)
   oder eigene Ankaufsdaten. Ergebnis ist immer eine Spanne, nie ein Versprechen.
   ========================================================= */
import type { LeadFahrzeug } from '@/data/types'

/** Ungefährer Neupreis-Basiswert je Marke/Modell in Euro (Demo-Werte) */
export const MODELL_BASIS: Record<string, Record<string, number>> = {
  Audi: { A1: 26000, A3: 34000, A4: 45000, A6: 58000, Q3: 42000, Q5: 56000, RS6: 135000, 'e-tron': 80000 },
  BMW: { '1er': 33000, '3er': 47000, '5er': 60000, X1: 43000, X3: 56000, X5: 82000, i4: 60000, 'R 1250 GS': 24000 },
  'Mercedes-Benz': { 'A-Klasse': 35000, 'C-Klasse': 50000, 'E-Klasse': 62000, GLC: 60000, 'V-Klasse': 65000, Sprinter: 50000 },
  Volkswagen: { Polo: 22000, Golf: 32000, Passat: 42000, Tiguan: 40000, ID3: 38000, 'T6.1 California': 70000, Caddy: 32000 },
  Opel: { Corsa: 20000, Astra: 27000, Mokka: 28000 },
  Ford: { Fiesta: 20000, Focus: 27000, Kuga: 36000, 'Transit Custom': 40000 },
  Skoda: { Fabia: 20000, Octavia: 32000, Superb: 42000, Kodiaq: 42000 },
  Seat: { Ibiza: 20000, Leon: 29000 },
  Toyota: { Yaris: 22000, Corolla: 30000, RAV4: 42000 },
  Tesla: { 'Model 3': 45000, 'Model Y': 50000 },
  Hyundai: { i30: 26000, Tucson: 38000, 'Ioniq 5': 48000 },
  Kia: { Ceed: 26000, Sportage: 37000 },
  Porsche: { '911': 125000, Macan: 75000, Cayenne: 95000 },
  MINI: { Cooper: 28000 },
  Fiat: { '500': 18000 },
  Renault: { Clio: 20000 },
  Peugeot: { '208': 21000 },
}

export const MARKEN = Object.keys(MODELL_BASIS).sort((a, b) => a.localeCompare(b, 'de'))
export const modelleVon = (marke: string) => Object.keys(MODELL_BASIS[marke] ?? {})

const ZUSTAND_FAKTOR: Record<LeadFahrzeug['zustand'], number> = {
  'sehr gut': 1.04,
  gut: 1,
  gebraucht: 0.92,
  'reparaturbedürftig': 0.72,
}

export function schaetzePreis(f: Pick<LeadFahrzeug, 'marke' | 'modell' | 'erstzulassung' | 'kilometer' | 'zustand' | 'unfallfrei' | 'scheckheft'>) {
  const basis = MODELL_BASIS[f.marke]?.[f.modell] ?? 30000
  const jahr = Number(f.erstzulassung.slice(0, 4)) || new Date().getFullYear() - 5
  const alter = Math.max(0, new Date().getFullYear() - jahr)
  // Wertverlust: 22 % im ersten Jahr, danach ca. 11 % pro Jahr
  let wert = basis * (alter === 0 ? 0.85 : 0.78 * Math.pow(0.89, alter - 1))
  // Kilometer: Abweichung von 15.000 km pro Jahr
  const sollKm = Math.max(1, alter) * 15000
  wert *= 1 - Math.max(-0.12, Math.min(0.35, ((f.kilometer - sollKm) / 10000) * 0.025))
  wert *= ZUSTAND_FAKTOR[f.zustand]
  if (!f.unfallfrei) wert *= 0.85
  if (f.scheckheft) wert *= 1.03
  wert = Math.max(500, wert)
  const runden = (v: number) => Math.round(v / 100) * 100
  return { min: runden(wert * 0.9), max: runden(wert * 1.06) }
}
