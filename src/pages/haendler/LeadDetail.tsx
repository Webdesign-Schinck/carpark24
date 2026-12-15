/* H3: Lead-Detail im Händlerportal. Spezifikation: planung/BAUPLAN.md, Abschnitt H3. */
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Check, X, Euro, CalendarPlus, BadgeCheck, ThumbsDown, CarFront, Info, Clock, CalendarDays } from 'lucide-react'
import { PortalSeite } from '@/components/layout/Portal'
import { Auswahl, Badge, Button, Feld, Karte, Leer, Modal, Textfeld } from '@/components/ui'
import { LeadAnsicht } from '@/components/portal/LeadAnsicht'
import { LeadStepper, LeadStatusBadge } from '@/components/portal/StatusBadge'
import { useDb } from '@/api/db'
import { leadById } from '@/api/selectors'
import { aktualisiereTermin, erstelleFahrzeug, erstelleTermin, gibAngebot, leadZurueckInPool, notizHinzufuegen, setzeLeadStatus } from '@/api'
import { useSession } from '@/store/session'
import { useToast } from '@/store/toast'
import { euro, datumZeit } from '@/lib/format'
import { restzeit, useJetzt } from '@/lib/zeit'
import type { Lead, LeadStatus, Termin } from '@/data/types'

type Dialog = null | 'angebot' | 'termin' | 'ankauf' | 'verloren'
const GRUENDE = ['Preisvorstellung zu hoch', 'Verkäufer nicht erreichbar', 'Fahrzeug anderweitig verkauft', 'Zustand passt nicht zum Profil', 'Verkäufer hat es sich anders überlegt', 'Sonstiges']
const mitte = (l: Lead) => Math.round((l.schaetzung.min + l.schaetzung.max) / 2 / 100) * 100

export default function LeadDetail() {
  const { id = '' } = useParams()
  const s = useSession()
  const toast = useToast()
  const nav = useNavigate()
  const h = s.haendler!
  const jetzt = useJetzt()
  const lead = useDb((db) => leadById(db, id))
  const paket = useDb((db) => db.pakete.find((p) => p.id === h.paketId))
  const fristH = useDb((db) => db.einstellungen.annahmeFristStunden)
  const termin = useDb((db) => (lead?.terminId ? db.termine.find((t) => t.id === lead.terminId) : undefined))

  const [dialog, setDialog] = useState<Dialog>(null)
  const [laedt, setLaedt] = useState(false)
  const [angebot, setAngebot] = useState({ betrag: '', tage: '3', text: '' })
  const [tf, setTf] = useState({ typ: 'besichtigung' as Termin['typ'], datum: '', zeit: '10:00', dauer: '30', ort: '' })
  const [ankauf, setAnkauf] = useState('')
  const [grund, setGrund] = useState(GRUENDE[0]!)

  if (!lead || (lead.haendlerId && lead.haendlerId !== h.id) || !lead.haendlerId)
    return (
      <PortalSeite titel="Lead nicht verfügbar" zurueck={{ to: '/portal/leads', label: 'Alle Leads' }}>
        <Leer icon={<Info className="size-6" />} titel={!lead ? 'Diesen Lead gibt es nicht' : 'Dieser Lead gehört nicht zu deinem Konto'} text="Du siehst hier nur Anfragen, die dir zugewiesen wurden." aktion={<Button to="/portal/leads">Zu meinen Leads</Button>} />
      </PortalSeite>
    )

  const l = lead
  const nutzerId = s.nutzerId!
  const eigen = h.eigenbetrieb
  const offenesAngebot = l.angebote.find((a) => a.status === 'offen' || a.status === 'angenommen')
  const abgeschlossen = l.status === 'angekauft' || l.status === 'vermittelt'
  const beendet = abgeschlossen || l.status === 'verloren'
  const frist = l.status === 'zugewiesen' ? restzeit(new Date(l.zugewiesenAm ?? l.erstelltAm).getTime() + fristH * 3600000, jetzt) : null

  const oeffne = (d: Exclude<Dialog, null>) => {
    if (d === 'angebot') setAngebot({ betrag: String(mitte(l)), tage: '3', text: `Hallo ${l.verkaeufer.name.split(' ')[0]}, nach Ihren Angaben machen wir Ihnen gern dieses Angebot für Ihren ${l.fahrzeug.marke} ${l.fahrzeug.modell}. Die Auszahlung erfolgt direkt bei Übergabe per Echtzeitüberweisung.` })
    if (d === 'termin') {
      const morgen = new Date(Date.now() + 86400000)
      setTf({ typ: 'besichtigung', datum: morgen.toISOString().slice(0, 10), zeit: '10:00', dauer: '30', ort: `${h.strasse}, ${h.plz} ${h.ort}` })
    }
    if (d === 'ankauf') setAnkauf(String(offenesAngebot?.betrag ?? mitte(l)))
    setDialog(d)
  }

  const setzeStatus = async (st: LeadStatus) => {
    if (st === l.status) return
    if (st === 'angebot') return oeffne('angebot')
    if (st === 'angekauft') return oeffne('ankauf')
    await setzeLeadStatus(l.id, st, nutzerId)
    toast(`Status: ${st === 'zugewiesen' ? 'Eingang' : st === 'kontaktiert' ? 'Kontakt' : 'Besichtigung'}`, 'info')
  }

  const sendeAngebot = async () => {
    const betrag = Number(angebot.betrag)
    if (!betrag || betrag < 100) return toast('Bitte einen Betrag eintragen', 'fehler')
    setLaedt(true)
    await gibAngebot(l.id, h.id, betrag, angebot.text, Number(angebot.tage))
    setLaedt(false); setDialog(null)
    toast(`Angebot über ${euro(betrag)} an ${l.verkaeufer.name} gesendet`)
  }

  const planeTermin = async () => {
    if (!tf.datum || !tf.zeit) return toast('Bitte Datum und Uhrzeit wählen', 'fehler')
    setLaedt(true)
    await erstelleTermin({
      haendlerId: h.id, leadId: l.id, typ: tf.typ, dauerMin: Number(tf.dauer), ort: tf.ort || h.ort, status: 'geplant',
      titel: `${tf.typ === 'besichtigung' ? 'Besichtigung' : tf.typ === 'abholung' ? 'Abholung' : tf.typ === 'probefahrt' ? 'Probefahrt' : 'Telefonat'} ${l.fahrzeug.marke} ${l.fahrzeug.modell}`,
      start: new Date(`${tf.datum}T${tf.zeit}`).toISOString(),
    })
    setLaedt(false); setDialog(null)
    toast('Termin eingetragen, der Verkäufer wird benachrichtigt')
  }

  const markiereAngekauft = async () => {
    const preis = Number(ankauf)
    if (!preis) return toast('Bitte den Ankaufspreis eintragen', 'fehler')
    setLaedt(true)
    await setzeLeadStatus(l.id, 'angekauft', nutzerId, { ankaufpreis: preis })
    setLaedt(false); setDialog(null)
    toast(eigen ? 'Ankauf verbucht' : `Ankauf verbucht, Erfolgsprovision ${euro(paket?.erfolgsprovision ?? 0)} wurde vorgemerkt`)
  }

  const markiereVerloren = async () => {
    setLaedt(true)
    await setzeLeadStatus(l.id, 'verloren', nutzerId, { verlustGrund: grund })
    setLaedt(false); setDialog(null)
    toast('Lead als verloren markiert', 'info')
  }

  const alsInserat = async () => {
    setLaedt(true)
    const f = l.fahrzeug
    const neu = await erstelleFahrzeug({
      titel: `${f.marke} ${f.modell} ${f.variante ?? ''}`.trim(), marke: f.marke, modell: f.modell, variante: f.variante ?? '', kategorie: 'pkw', karosserie: 'Limousine',
      erstzulassung: f.erstzulassung, kilometer: f.kilometer, kraftstoff: f.kraftstoff, getriebe: f.getriebe, leistungKw: f.leistungKw ?? 100, farbe: f.farbe ?? 'Unbekannt',
      vorbesitzer: f.vorbesitzer, hu: f.hu, unfallfrei: f.unfallfrei, scheckheft: f.scheckheft, preis: Math.round(((l.ankaufpreis ?? mitte(l)) * 1.15) / 100) * 100,
      preisTyp: 'festpreis', mwstAusweisbar: false, bilder: [], ausstattung: f.ausstattung,
      beschreibung: `${f.marke} ${f.modell} aus eigenem Ankauf, ${f.zustand}${f.unfallfrei ? ', unfallfrei' : ''}${f.scheckheft ? ', scheckheftgepflegt' : ''}. Bitte Beschreibung und Fotos ergänzen.`,
      anbieterTyp: 'haendler', anbieterId: h.id, plz: h.plz, ort: h.ort, status: 'entwurf', quelle: 'ankauf',
    })
    setLaedt(false)
    toast('Inserat als Entwurf angelegt')
    nav(`/portal/bestand/${neu.id}`)
  }

  const aktionen = (
    <Karte titel="Aktionen">
      {frist && (
        <div className={`mb-4 rounded-2xl p-4 ${frist.dringend ? 'bg-danger-100' : 'bg-signal-100'}`}>
          <p className="flex items-center gap-2 text-sm font-bold"><Clock className="size-4" />Annahmefrist: {frist.text}</p>
          <p className="mt-1 text-xs text-ink-700">Nimmst du den Lead nicht rechtzeitig an, geht er an den nächsten Händler.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button variante="outline" groesse="sm" icon={<X className="size-4" />} onClick={async () => { await leadZurueckInPool(l.id, nutzerId, 'Vom Händler abgelehnt'); toast('Lead abgelehnt', 'info'); nav('/portal/leads') }}>Ablehnen</Button>
            <Button groesse="sm" icon={<Check className="size-4" />} onClick={async () => { await setzeLeadStatus(l.id, 'kontaktiert', nutzerId); toast('Lead angenommen') }}>Annehmen</Button>
          </div>
        </div>
      )}
      {termin && (
        <div className="mb-4 rounded-2xl bg-ink-900 p-4 text-white">
          <p className="flex items-center gap-2 text-sm font-bold"><CalendarDays className="size-4" />{termin.titel}</p>
          <p className="mt-1 text-sm text-white/70">{datumZeit(termin.start)}, {termin.ort}</p>
          <div className="mt-2 flex items-center gap-2">
            <Badge ton={termin.status === 'bestaetigt' ? 'success' : 'neutral'}>{termin.status === 'bestaetigt' ? 'Bestätigt' : termin.status === 'erledigt' ? 'Erledigt' : termin.status === 'abgesagt' ? 'Abgesagt' : 'Geplant'}</Badge>
            {termin.status === 'geplant' && <button className="text-xs font-bold text-brand-300 hover:underline" onClick={async () => { await aktualisiereTermin(termin.id, { status: 'bestaetigt' }); toast('Termin bestätigt') }}>Bestätigen</button>}
          </div>
        </div>
      )}
      {beendet ? (
        <div className="space-y-3">
          <p className="flex items-center gap-2 text-sm font-semibold">{abgeschlossen ? <BadgeCheck className="size-5 text-success-500" /> : <ThumbsDown className="size-5 text-danger-500" />}Dieser Lead ist abgeschlossen. <LeadStatusBadge status={l.status} /></p>
          {abgeschlossen && <Button block magnetisch icon={<CarFront className="size-4" />} laedt={laedt} onClick={alsInserat}>Als Inserat übernehmen</Button>}
          <Button block variante="outline" onClick={() => setzeLeadStatus(l.id, 'kontaktiert', nutzerId)}>Wieder öffnen</Button>
        </div>
      ) : (
        <div className="grid gap-2.5">
          <Button block icon={<Euro className="size-4" />} onClick={() => oeffne('angebot')}>{offenesAngebot ? 'Neues Angebot abgeben' : 'Angebot abgeben'}</Button>
          <Button block variante="dark" icon={<CalendarPlus className="size-4" />} onClick={() => oeffne('termin')}>Termin planen</Button>
          <div className="grid grid-cols-2 gap-2.5">
            <Button variante="success" block icon={<BadgeCheck className="size-4" />} onClick={() => oeffne('ankauf')}>Angekauft</Button>
            <Button variante="outline" block icon={<ThumbsDown className="size-4" />} onClick={() => oeffne('verloren')}>Verloren</Button>
          </div>
        </div>
      )}
      {!eigen && paket && (
        <p className="mt-4 flex gap-2 rounded-2xl bg-ink-50 p-3 text-xs text-ink-600"><Info className="mt-0.5 size-4 shrink-0 text-brand-600" />Bei erfolgreichem Ankauf fällt eine Erfolgsprovision von {euro(paket.erfolgsprovision)} an (Paket {paket.name}).</p>
      )}
    </Karte>
  )

  return (
    <PortalSeite
      titel={`${l.fahrzeug.marke} ${l.fahrzeug.modell}`}
      untertitel={<span className="flex flex-wrap items-center gap-2">Vorgang {l.id}<LeadStatusBadge status={l.status} /></span>}
      zurueck={{ to: '/portal/leads', label: 'Alle Leads' }}
      aktionen={<Link to="/portal/nachrichten" className="text-sm font-bold text-brand-600 hover:underline">Zu den Nachrichten</Link>}
    >
      <div className="card-light mb-6 p-5 sm:p-6">
        <LeadStepper status={l.status} onSelect={beendet ? undefined : setzeStatus} />
        {!beendet && <p className="mt-3 text-center text-xs text-ink-400">Klicke auf einen Schritt, um den Status zu setzen.</p>}
      </div>

      <LeadAnsicht lead={l} aktionen={aktionen} entfernungVon={[h.lat, h.lng]} onNotiz={(t) => notizHinzufuegen(l.id, nutzerId, t).then(() => toast('Notiz gespeichert'))} />

      {/* Angebot */}
      <Modal offen={dialog === 'angebot'} onClose={() => setDialog(null)} titel="Angebot abgeben"
        fuss={<><Button variante="ghost" onClick={() => setDialog(null)}>Abbrechen</Button><Button laedt={laedt} onClick={sendeAngebot}>Angebot senden</Button></>}>
        <div className="space-y-4">
          <p className="rounded-2xl bg-ink-50 p-3 text-sm text-ink-600">Schätzung: <b>{euro(l.schaetzung.min)} bis {euro(l.schaetzung.max)}</b>{l.preisvorstellung ? <>, Wunsch des Verkäufers: <b>{euro(l.preisvorstellung)}</b></> : null}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Feld label="Dein Angebot in Euro" type="number" min={0} value={angebot.betrag} onChange={(e) => setAngebot((a) => ({ ...a, betrag: e.target.value }))} />
            <Auswahl label="Gültig für" value={angebot.tage} onChange={(e) => setAngebot((a) => ({ ...a, tage: e.target.value }))}>
              {[['1', '1 Tag'], ['3', '3 Tage'], ['7', '7 Tage']].map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </Auswahl>
          </div>
          <Textfeld label="Nachricht an den Verkäufer" value={angebot.text} onChange={(e) => setAngebot((a) => ({ ...a, text: e.target.value }))} className="min-h-32" />
          {offenesAngebot && <p className="text-xs text-ink-500">Dein bisheriges Angebot ({euro(offenesAngebot.betrag)}) wird durch dieses ersetzt.</p>}
        </div>
      </Modal>

      {/* Termin */}
      <Modal offen={dialog === 'termin'} onClose={() => setDialog(null)} titel="Termin planen"
        fuss={<><Button variante="ghost" onClick={() => setDialog(null)}>Abbrechen</Button><Button laedt={laedt} onClick={planeTermin}>Termin eintragen</Button></>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Auswahl label="Art" value={tf.typ} onChange={(e) => setTf((t) => ({ ...t, typ: e.target.value as Termin['typ'] }))}>
              <option value="besichtigung">Besichtigung</option><option value="abholung">Abholung</option><option value="telefonat">Telefonat</option><option value="probefahrt">Probefahrt</option>
            </Auswahl>
          </div>
          <Feld label="Datum" type="date" value={tf.datum} onChange={(e) => setTf((t) => ({ ...t, datum: e.target.value }))} />
          <Feld label="Uhrzeit" type="time" value={tf.zeit} onChange={(e) => setTf((t) => ({ ...t, zeit: e.target.value }))} />
          <Auswahl label="Dauer" value={tf.dauer} onChange={(e) => setTf((t) => ({ ...t, dauer: e.target.value }))}>
            {['15', '30', '45', '60'].map((m) => <option key={m} value={m}>{m} Minuten</option>)}
          </Auswahl>
          <Feld label="Ort" value={tf.ort} onChange={(e) => setTf((t) => ({ ...t, ort: e.target.value }))} />
        </div>
      </Modal>

      {/* Ankauf */}
      <Modal offen={dialog === 'ankauf'} onClose={() => setDialog(null)} titel="Als angekauft markieren"
        fuss={<><Button variante="ghost" onClick={() => setDialog(null)}>Abbrechen</Button><Button variante="success" laedt={laedt} onClick={markiereAngekauft}>Ankauf verbuchen</Button></>}>
        <div className="space-y-4">
          <Feld label="Ankaufspreis in Euro" type="number" min={0} value={ankauf} onChange={(e) => setAnkauf(e.target.value)} hinweis={offenesAngebot ? `Vorgeschlagen aus deinem Angebot (${euro(offenesAngebot.betrag)})` : `Vorgeschlagen aus der Schätzung (${euro(mitte(l))})`} />
          {!eigen && paket && <p className="rounded-2xl bg-ink-50 p-3 text-sm text-ink-600">Dafür wird eine Erfolgsprovision von {euro(paket.erfolgsprovision)} netto vorgemerkt.</p>}
        </div>
      </Modal>

      {/* Verloren */}
      <Modal offen={dialog === 'verloren'} onClose={() => setDialog(null)} titel="Lead als verloren markieren"
        fuss={<><Button variante="ghost" onClick={() => setDialog(null)}>Abbrechen</Button><Button variante="danger" laedt={laedt} onClick={markiereVerloren}>Als verloren markieren</Button></>}>
        <Auswahl label="Grund" value={grund} onChange={(e) => setGrund(e.target.value)}>{GRUENDE.map((g) => <option key={g}>{g}</option>)}</Auswahl>
      </Modal>
    </PortalSeite>
  )
}
