/* Zeit-Helfer für Countdowns. */
import { useEffect, useState } from 'react'

/** Aktuelle Zeit in Millisekunden, aktualisiert sich alle `ms` */
export function useJetzt(ms = 30000) {
  const [t, setT] = useState(() => Date.now())
  useEffect(() => {
    const i = setInterval(() => setT(Date.now()), ms)
    return () => clearInterval(i)
  }, [ms])
  return t
}

/** "noch 5 Std. 12 Min." oder "abgelaufen" */
export function restzeit(bisMs: number, jetztMs: number) {
  const rest = bisMs - jetztMs
  if (rest <= 0) return { text: 'abgelaufen', abgelaufen: true, dringend: true, ms: 0 }
  const min = Math.floor(rest / 60000)
  const tage = Math.floor(min / 1440)
  const std = Math.floor((min % 1440) / 60)
  const m = min % 60
  const text = tage > 0 ? `noch ${tage} T. ${std} Std.` : std > 0 ? `noch ${std} Std. ${m} Min.` : `noch ${m} Min.`
  return { text, abgelaufen: false, dringend: rest < 3 * 3600000, ms: rest }
}
