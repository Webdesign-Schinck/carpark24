/* Formatierung im deutschen Stil. Immer diese Helfer nutzen, nie Zahlen roh ausgeben. */

const eur0 = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
const eur2 = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 })
const num = new Intl.NumberFormat('de-DE')

export const euro = (v: number, cent = false) => (cent ? eur2 : eur0).format(v)
export const zahl = (v: number) => num.format(v)
export const km = (v: number) => `${num.format(v)} km`
export const kwPs = (kw: number) => `${kw} kW (${Math.round(kw * 1.35962)} PS)`
export const ps = (kw: number) => Math.round(kw * 1.35962)

/** "2020-04" -> "04/2020" */
export const ez = (yyyymm: string) => {
  const [y, m] = yyyymm.split('-')
  return `${m}/${y}`
}
export const ezJahr = (yyyymm: string) => Number(yyyymm.slice(0, 4))

export const datum = (iso: string) =>
  new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
export const datumKurz = (iso: string) => new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: 'short' })
export const uhrzeit = (iso: string) => new Date(iso).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
export const datumZeit = (iso: string) => `${datum(iso)}, ${uhrzeit(iso)} Uhr`
export const wochentag = (iso: string) => new Date(iso).toLocaleDateString('de-DE', { weekday: 'short' })

/** "vor 5 Min.", "vor 3 Std.", "gestern", "vor 4 Tagen" */
export function relativ(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const min = Math.round(diff / 60000)
  if (min < 1) return 'gerade eben'
  if (min < 60) return `vor ${min} Min.`
  const std = Math.round(min / 60)
  if (std < 24) return `vor ${std} Std.`
  const tage = Math.round(std / 24)
  if (tage === 1) return 'gestern'
  if (tage < 30) return `vor ${tage} Tagen`
  return datum(iso)
}

export const prozent = (v: number, stellen = 0) => `${v.toLocaleString('de-DE', { maximumFractionDigits: stellen })} %`

export const initialen = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((t) => t[0]!.toUpperCase())
    .join('')

/** Pfad zu Dateien in public/, funktioniert auch unter GitHub Pages Unterordnern */
export const asset = (p: string) => `${import.meta.env.BASE_URL}${p.replace(/^\//, '')}`
