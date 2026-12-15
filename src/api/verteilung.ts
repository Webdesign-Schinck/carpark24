/* =========================================================
   Lead-Verteilung: Herzstück des Geschäftsmodells.
   Ein neuer Lead läuft die aktiven Regeln nach Priorität durch.
   Die erste passende Regel bestimmt den Händler.
   Annahmefrist: Reagiert der Händler nicht rechtzeitig, geht der Lead an die nächste Regel
   (in der Vorschau nur angezeigt, nicht zeitgesteuert).
   ========================================================= */
import type { Datenbank, Haendler, Lead, Verteilregel } from '@/data/types'

/** Grobe Koordinaten für Demo-PLZ (Großraum München). Produktiv: PLZ-Geodatenbank. */
const PLZ_GEO: Record<string, [number, number]> = {
  '80331': [48.137, 11.575], '80796': [48.163, 11.574], '81241': [48.141, 11.46], '81737': [48.103, 11.648], '81379': [48.093, 11.52],
  '80939': [48.205, 11.585], '85221': [48.26, 11.434], '85354': [48.401, 11.744], '82110': [48.131, 11.37], '82152': [48.106, 11.425],
  '85540': [48.108, 11.725], '82515': [47.913, 11.425], '85435': [48.31, 11.906], '82256': [48.178, 11.255], '85716': [48.28, 11.57],
  '85737': [48.226, 11.68], '82008': [48.065, 11.61], '82024': [48.05, 11.6], '85748': [48.249, 11.651], '82211': [48.0, 11.175], '82031': [48.04, 11.53],
}
export const geoVonPlz = (plz: string): [number, number] => PLZ_GEO[plz] ?? [48.137, 11.575]

export function entfernungKm(a: [number, number], b: [number, number]) {
  const R = 6371
  const dLat = ((b[0] - a[0]) * Math.PI) / 180
  const dLng = ((b[1] - a[1]) * Math.PI) / 180
  const x = Math.sin(dLat / 2) ** 2 + Math.cos((a[0] * Math.PI) / 180) * Math.cos((b[0] * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return Math.round(2 * R * Math.asin(Math.sqrt(x)))
}

export interface VerteilErgebnis {
  regel?: Verteilregel
  haendler?: Haendler
  begruendung: string[]
}

function passt(regel: Verteilregel, lead: Lead): { ok: boolean; gruende: string[] } {
  const k = regel.kriterien
  const g: string[] = []
  const wert = (lead.schaetzung.min + lead.schaetzung.max) / 2
  if (k.wunsch && !k.wunsch.includes(lead.wunsch)) return { ok: false, gruende: [`Wunsch "${lead.wunsch}" passt nicht`] }
  if (k.marken && !k.marken.includes(lead.fahrzeug.marke)) return { ok: false, gruende: [`Marke ${lead.fahrzeug.marke} nicht im Filter`] }
  if (k.kraftstoffe && !k.kraftstoffe.includes(lead.fahrzeug.kraftstoff)) return { ok: false, gruende: ['Kraftstoff passt nicht'] }
  if (k.minWert && wert < k.minWert) return { ok: false, gruende: ['Fahrzeugwert unter Mindestwert'] }
  if (k.maxWert && wert > k.maxWert) return { ok: false, gruende: ['Fahrzeugwert über Höchstwert'] }
  if (k.maxAlterJahre && new Date().getFullYear() - Number(lead.fahrzeug.erstzulassung.slice(0, 4)) > k.maxAlterJahre)
    return { ok: false, gruende: ['Fahrzeug zu alt'] }
  g.push(`Regel "${regel.name}" passt`)
  return { ok: true, gruende: g }
}

/** Findet den passenden Händler für einen Lead. Ändert nichts an der Datenbank. */
export function findeHaendler(db: Datenbank, lead: Lead): VerteilErgebnis {
  const begruendung: string[] = []
  const regeln = db.verteilregeln.filter((r) => r.aktiv).sort((a, b) => a.prioritaet - b.prioritaet)
  const kundeGeo = geoVonPlz(lead.verkaeufer.plz)

  for (const regel of regeln) {
    const p = passt(regel, lead)
    if (!p.ok) {
      begruendung.push(`${regel.name}: ${p.gruende[0]}`)
      continue
    }
    const kandidaten = regel.haendlerIds
      .map((id) => db.haendler.find((h) => h.id === id))
      .filter((h): h is Haendler => !!h && h.status === 'aktiv')
      .map((h) => ({ h, km: entfernungKm(kundeGeo, [h.lat, h.lng]) }))
      .filter(({ h, km }) => km <= (regel.kriterien.radiusKm ?? h.einzugsgebietKm))

    if (!kandidaten.length) {
      begruendung.push(`${regel.name}: kein aktiver Händler im Umkreis`)
      continue
    }
    let wahl = kandidaten[0]!
    if (regel.modus === 'naechster-haendler') wahl = [...kandidaten].sort((a, b) => a.km - b.km)[0]!
    if (regel.modus === 'rundlauf') {
      // Händler mit den wenigsten Leads in den letzten 30 Tagen
      const grenze = Date.now() - 30 * 86400000
      const last = (id: string) => db.leads.filter((l) => l.haendlerId === id && new Date(l.erstelltAm).getTime() > grenze).length
      wahl = [...kandidaten].sort((a, b) => last(a.h.id) - last(b.h.id))[0]!
    }
    begruendung.push(`${regel.name}: ${wahl.h.firma} (${wahl.km} km entfernt)`)
    return { regel, haendler: wahl.h, begruendung }
  }
  begruendung.push('Keine Regel passt: Lead bleibt im Pool für manuelle Zuweisung')
  return { begruendung }
}
