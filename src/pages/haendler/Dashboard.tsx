/* =========================================================
   H1 Händler-Dashboard (Referenz für alle Portalseiten).
   Muster: PortalSeite > Kennzahlen-Reihe > Raster aus Karten.
   Daten nur über useDb + Selektoren, Aktionen nur über src/api.
   ========================================================= */
import { Link } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Inbox, TrendingUp, Percent, Wallet, CalendarDays, ArrowRight, Check, X, MapPin, Gauge, Clock } from 'lucide-react'
import { PortalSeite } from '@/components/layout/Portal'
import { Badge, Button, FahrzeugBild, Karte, Kennzahl, Leer } from '@/components/ui'
import { useDb } from '@/api/db'
import { leadKennzahlen, leadsProTag, leadsVonHaendler } from '@/api/selectors'
import { setzeLeadStatus, leadZurueckInPool, entfernungKm, geoVonPlz } from '@/api'
import { useSession } from '@/store/session'
import { useToast } from '@/store/toast'
import { euro, ez, relativ, uhrzeit, wochentag, zahl, datumKurz } from '@/lib/format'

export default function Dashboard() {
  const s = useSession()
  const toast = useToast()
  const h = s.haendler!
  const leads = useDb((db) => leadsVonHaendler(db, h.id))
  const paket = useDb((db) => db.pakete.find((p) => p.id === h.paketId))
  const termine = useDb((db) => db.termine.filter((t) => t.haendlerId === h.id && new Date(t.start).getTime() > Date.now() - 3600000).sort((a, b) => a.start.localeCompare(b.start)).slice(0, 5))
  const k = leadKennzahlen(leads, 30)
  // Vergleich: Leads 60 bis 30 Tage zurück
  const vorher = { anzahl: leads.filter((l) => { const t = Date.now() - new Date(l.erstelltAm).getTime(); return t >= 30 * 86400000 && t < 60 * 86400000 }).length }
  const verlauf = leadsProTag(leads, 30)
  const zurAnnahme = leads.filter((l) => l.status === 'zugewiesen')
  const imMonat = leads.filter((l) => new Date(l.erstelltAm).getMonth() === new Date().getMonth()).length
  const stunde = new Date().getHours()
  const gruss = stunde < 11 ? 'Guten Morgen' : stunde < 18 ? 'Hallo' : 'Guten Abend'

  return (
    <PortalSeite
      titel={`${gruss}, ${s.nutzer?.vorname}`}
      untertitel={`${h.firma} · ${zurAnnahme.length} neue Leads warten auf dich`}
      aktionen={<>
        <Button to="/portal/bestand/neu" variante="outline">Inserat anlegen</Button>
        <Button to="/portal/leads" iconRechts={<ArrowRight className="size-4" />}>Zu den Leads</Button>
      </>}
    >
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Kennzahl label="Leads (30 Tage)" wert={k.anzahl} icon={<Inbox className="size-5" />} trend={{ wert: `${Math.abs(k.anzahl - vorher.anzahl)} zum Vormonat`, positiv: k.anzahl >= vorher.anzahl }} />
        <Kennzahl label="Offene Leads" wert={k.offen} icon={<TrendingUp className="size-5" />} ton="info" />
        <Kennzahl label="Abschlussquote" wert={`${k.quote} %`} icon={<Percent className="size-5" />} ton="success" />
        <Kennzahl label="Ankaufvolumen (30 Tage)" wert={euro(k.ankaufVolumen)} icon={<Wallet className="size-5" />} ton="signal" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Karte titel="Leads der letzten 30 Tage" aktion={<Badge ton="brand">Live</Badge>}>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={verlauf} margin={{ left: -24, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="gLeads" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2F6BFF" stopOpacity={0.35} /><stop offset="100%" stopColor="#2F6BFF" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid stroke="#e9ecf1" vertical={false} />
                <XAxis dataKey="tag" tick={{ fontSize: 11, fill: '#8a93a3' }} tickLine={false} axisLine={false} interval={4} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#8a93a3' }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: 14, border: '1px solid #e9ecf1', fontSize: 13 }} />
                <Area type="monotone" dataKey="anzahl" name="Leads" stroke="#2F6BFF" strokeWidth={2.5} fill="url(#gLeads)" />
                <Area type="monotone" dataKey="abgeschlossen" name="Abgeschlossen" stroke="#16B878" strokeWidth={2} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Karte>

        <Karte titel="Nächste Termine" aktion={<Link to="/portal/termine" className="text-sm font-bold text-brand-600">Kalender</Link>}>
          {termine.length ? (
            <ul className="space-y-2">
              {termine.map((t) => (
                <li key={t.id} className="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-ink-50">
                  <span className="flex w-14 shrink-0 flex-col items-center rounded-xl bg-ink-900 py-1.5 text-white">
                    <span className="text-[0.65rem] font-bold uppercase text-ink-400">{wochentag(t.start)}</span>
                    <span className="text-sm font-bold">{datumKurz(t.start)}</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{t.titel}</p>
                    <p className="flex items-center gap-1 text-xs text-ink-500"><Clock className="size-3" />{uhrzeit(t.start)} Uhr · {t.ort}</p>
                  </div>
                  <Badge ton={t.status === 'bestaetigt' ? 'success' : 'neutral'}>{t.status === 'bestaetigt' ? 'Bestätigt' : 'Geplant'}</Badge>
                </li>
              ))}
            </ul>
          ) : <Leer icon={<CalendarDays />} titel="Keine Termine" />}
        </Karte>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Karte titel={`Neue Leads zur Annahme (${zurAnnahme.length})`} aktion={<Link to="/portal/leads" className="text-sm font-bold text-brand-600">Alle Leads</Link>}>
          {zurAnnahme.length ? (
            <ul className="divide-y divide-ink-100">
              {zurAnnahme.slice(0, 5).map((l) => {
                const km = entfernungKm(geoVonPlz(l.verkaeufer.plz), [h.lat, h.lng])
                return (
                  <li key={l.id} className="flex flex-wrap items-center gap-4 py-4 first:pt-0 last:pb-0">
                    <FahrzeugBild src={l.fahrzeug.bilder[0]} alt={l.fahrzeug.modell} label={l.fahrzeug.marke} className="h-16 w-24 shrink-0 rounded-xl" />
                    <Link to={`/portal/leads/${l.id}`} className="min-w-0 flex-1 basis-60">
                      <p className="font-bold">{l.fahrzeug.marke} {l.fahrzeug.modell} <span className="font-normal text-ink-500">{l.fahrzeug.variante}</span></p>
                      <p className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-ink-500">
                        <span>EZ {ez(l.fahrzeug.erstzulassung)}</span><span className="flex items-center gap-1"><Gauge className="size-3" />{zahl(l.fahrzeug.kilometer)} km</span>
                        <span className="flex items-center gap-1"><MapPin className="size-3" />{l.verkaeufer.ort}, {km} km</span><span>{relativ(l.erstelltAm)}</span>
                      </p>
                    </Link>
                    <div className="text-right">
                      <p className="price text-lg">{euro(l.schaetzung.min)} bis {euro(l.schaetzung.max)}</p>
                      <p className="text-xs text-ink-500">Schätzung</p>
                    </div>
                    <div className="flex gap-2">
                      <Button groesse="sm" variante="outline" icon={<X className="size-4" />} onClick={async () => { await leadZurueckInPool(l.id, s.nutzerId!, 'Vom Händler abgelehnt'); toast('Lead abgelehnt, geht zurück in den Pool', 'info') }}>Ablehnen</Button>
                      <Button groesse="sm" icon={<Check className="size-4" />} onClick={async () => { await setzeLeadStatus(l.id, 'kontaktiert', s.nutzerId!); toast('Lead angenommen') }}>Annehmen</Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : <Leer icon={<Inbox />} titel="Alles erledigt" text="Neue Verkaufsanfragen aus deinem Gebiet erscheinen hier automatisch." />}
        </Karte>

        <Karte titel={`Paket ${paket?.name}`} aktion={<Link to="/portal/paket" className="text-sm font-bold text-brand-600">Verwalten</Link>}>
          <p className="text-sm text-ink-500">Lead-Kontingent diesen Monat</p>
          <p className="price mt-1 text-4xl">{imMonat}<span className="text-xl text-ink-400"> / {paket?.leadsInklusive}</span></p>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-ink-100">
            <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-400" style={{ width: `${Math.min(100, (imMonat / (paket?.leadsInklusive || 1)) * 100)}%` }} />
          </div>
          <ul className="mt-6 space-y-3 text-sm">
            <li className="flex justify-between"><span className="text-ink-500">Monatsgebühr</span><b>{euro(paket?.preis ?? 0)}</b></li>
            <li className="flex justify-between"><span className="text-ink-500">Erfolgsprovision je Ankauf</span><b>{h.eigenbetrieb ? 'entfällt (Eigenbetrieb)' : euro(paket?.erfolgsprovision ?? 0)}</b></li>
            <li className="flex justify-between"><span className="text-ink-500">Einzugsgebiet</span><b>{h.einzugsgebietKm} km</b></li>
          </ul>
        </Karte>
      </div>
    </PortalSeite>
  )
}
