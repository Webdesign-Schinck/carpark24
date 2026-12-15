/* =========================================================
   Demo-Preisschätzung für den Ankauf-Funnel.
   Bewusst einfach: Basiswert je Modell, Abzüge für Alter, Kilometer, Zustand.
   In Produktion ersetzt durch eine echte Bewertungs-API (z. B. DAT oder Schwacke)
   oder eigene Ankaufsdaten. Ergebnis ist immer eine Spanne, nie ein Versprechen.
   ========================================================= */
import type { LeadFahrzeug } from '@/data/types'

/** Ungefährer Neupreis-Basiswert je Marke/Modell in Euro (Demo-Werte) */
export const MODELL_BASIS: Record<string, Record<string, number>> = {
  Audi: { A1: 26000, A3: 34000, A4: 45000, A5: 50000, A6: 58000, Q2: 32000, Q3: 42000, Q5: 56000, Q7: 78000, RS6: 135000, 'e-tron': 80000 },
  BMW: { '1er': 33000, '2er': 38000, '3er': 47000, '4er': 52000, '5er': 60000, X1: 43000, X3: 56000, X5: 82000, i3: 40000, i4: 60000, 'R 1250 GS': 24000 },
  'Mercedes-Benz': { 'A-Klasse': 35000, 'B-Klasse': 37000, 'C-Klasse': 50000, 'E-Klasse': 62000, CLA: 42000, GLA: 44000, GLC: 60000, GLE: 80000, 'V-Klasse': 65000, Sprinter: 50000 },
  Volkswagen: { Polo: 22000, Golf: 32000, 'Golf Variant': 34000, Passat: 42000, 'T-Roc': 32000, Tiguan: 40000, Touran: 36000, ID3: 38000, ID4: 46000, 'T6.1 California': 70000, Caddy: 32000 },
  Opel: { Corsa: 20000, Astra: 27000, Mokka: 28000, Insignia: 36000, Zafira: 34000 },
  Ford: { Fiesta: 20000, Focus: 27000, Puma: 29000, Kuga: 36000, Mustang: 60000, 'Transit Custom': 40000 },
  Skoda: { Fabia: 20000, Scala: 24000, Octavia: 32000, Superb: 42000, Karoq: 34000, Kodiaq: 42000, Enyaq: 48000 },
  Seat: { Ibiza: 20000, Arona: 24000, Leon: 29000, Ateca: 32000 },
  Cupra: { Born: 40000, Formentor: 42000, Leon: 38000 },
  Toyota: { Aygo: 16000, Yaris: 22000, Corolla: 30000, 'C-HR': 32000, RAV4: 42000 },
  Tesla: { 'Model 3': 45000, 'Model Y': 50000, 'Model S': 95000 },
  Hyundai: { i10: 15000, i20: 20000, i30: 26000, Kona: 30000, Tucson: 38000, 'Ioniq 5': 48000 },
  Kia: { Picanto: 15000, Ceed: 26000, Niro: 34000, Sportage: 37000, EV6: 50000 },
  Porsche: { '911': 125000, Boxster: 70000, Macan: 75000, Cayenne: 95000, Taycan: 100000 },
  MINI: { Cooper: 28000, Countryman: 36000, Clubman: 32000 },
  Fiat: { '500': 18000, Panda: 15000, Tipo: 20000 },
  Renault: { Twingo: 15000, Clio: 20000, Captur: 25000, Megane: 28000, Zoe: 32000 },
  Peugeot: { '208': 21000, '308': 28000, '2008': 26000, '3008': 35000 },
  Volvo: { XC40: 42000, XC60: 55000, XC90: 75000, V60: 48000 },
  Mazda: { Mazda2: 19000, Mazda3: 27000, 'CX-5': 35000, 'MX-5': 30000 },
  Nissan: { Micra: 17000, Juke: 24000, Qashqai: 32000, Leaf: 36000 },
  Dacia: { Sandero: 13000, Duster: 20000, Jogger: 19000 },
  'Citroën': { C3: 18000, C4: 26000, 'C5 Aircross': 33000 },
  Smart: { fortwo: 18000, forfour: 19000 },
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
