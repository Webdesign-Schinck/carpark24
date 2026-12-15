/* K6: Profil im Verkäuferkonto. Spezifikation: planung/BAUPLAN.md, Abschnitt K6. */
import { useState } from 'react'
import { Bell, KeyRound, Trash2, UserRound } from 'lucide-react'
import { PortalSeite } from '@/components/layout/Portal'
import { Avatar, Button, Checkbox, Feld, Karte, Modal } from '@/components/ui'
import { aktualisiereNutzer } from '@/api'
import { useSession } from '@/store/session'
import { useToast } from '@/store/toast'

export default function Profil() {
  const s = useSession()
  const toast = useToast()
  const n = s.nutzer!
  const [f, setF] = useState({ vorname: n.vorname, nachname: n.nachname, email: n.email, telefon: n.telefon, plz: n.plz, ort: n.ort })
  const [laedt, setLaedt] = useState(false)
  const [mitteilung, setMitteilung] = useState({ email: true, push: true, whatsapp: false })
  const [pw, setPw] = useState({ alt: '', neu: '', neu2: '' })
  const [loeschen, setLoeschen] = useState(false)
  const [bestaetigung, setBestaetigung] = useState('')

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((x) => ({ ...x, [k]: e.target.value }))
  const geaendert = (Object.keys(f) as (keyof typeof f)[]).some((k) => f[k] !== n[k])
  const pflicht = !!f.vorname.trim() && !!f.nachname.trim() && /.+@.+\..+/.test(f.email)

  const speichere = async () => {
    if (!pflicht) return toast('Bitte Name und eine gültige E-Mail angeben', 'fehler')
    setLaedt(true)
    await aktualisiereNutzer(n.id, f)
    setLaedt(false)
    toast('Profil gespeichert')
  }

  const passwortAendern = () => {
    if (pw.neu.length < 8) return toast('Das neue Passwort braucht mindestens 8 Zeichen', 'fehler')
    if (pw.neu !== pw.neu2) return toast('Die beiden neuen Passwörter stimmen nicht überein', 'fehler')
    setPw({ alt: '', neu: '', neu2: '' })
    toast('Passwort geändert (in der Vorschau nur simuliert)')
  }

  return (
    <PortalSeite titel="Profil" untertitel="Deine Daten und Einstellungen">
      <div className="grid gap-6 lg:grid-cols-2">
        <Karte titel="Persönliche Daten" className="lg:col-span-2">
          <div className="mb-5 flex items-center gap-4"><Avatar name={`${n.vorname} ${n.nachname}`} farbe={n.avatarFarbe} groesse={64} /><div><p className="font-bold">{n.vorname} {n.nachname}</p><p className="flex items-center gap-1.5 text-sm text-ink-500"><UserRound className="size-4" />Privatkonto</p></div></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Feld label="Vorname" value={f.vorname} onChange={set('vorname')} />
            <Feld label="Nachname" value={f.nachname} onChange={set('nachname')} />
            <Feld label="E-Mail" type="email" value={f.email} onChange={set('email')} />
            <Feld label="Telefon" type="tel" value={f.telefon} onChange={set('telefon')} />
            <Feld label="PLZ" value={f.plz} onChange={set('plz')} maxLength={5} />
            <Feld label="Ort" value={f.ort} onChange={set('ort')} />
          </div>
          <div className="mt-5 flex justify-end"><Button laedt={laedt} disabled={!geaendert} onClick={speichere}>Änderungen speichern</Button></div>
        </Karte>

        <Karte titel="Benachrichtigungen">
          <p className="mb-4 flex items-center gap-2 text-sm text-ink-500"><Bell className="size-4" />Wie sollen wir dich bei neuen Angeboten und Nachrichten informieren?</p>
          <div className="space-y-4">
            <Checkbox label="E-Mail" checked={mitteilung.email} onChange={(v) => { setMitteilung((m) => ({ ...m, email: v })); toast(`E-Mail ${v ? 'an' : 'aus'}`, 'info') }} />
            <Checkbox label="Push-Mitteilung in der App" checked={mitteilung.push} onChange={(v) => { setMitteilung((m) => ({ ...m, push: v })); toast(`Push ${v ? 'an' : 'aus'}`, 'info') }} />
            <Checkbox label="WhatsApp" checked={mitteilung.whatsapp} onChange={(v) => { setMitteilung((m) => ({ ...m, whatsapp: v })); toast(`WhatsApp ${v ? 'an' : 'aus'}`, 'info') }} />
          </div>
        </Karte>

        <Karte titel="Passwort ändern">
          <p className="mb-4 flex items-center gap-2 text-sm text-ink-500"><KeyRound className="size-4" />Wähle mindestens 8 Zeichen.</p>
          <div className="space-y-4">
            <Feld label="Aktuelles Passwort" type="password" value={pw.alt} onChange={(e) => setPw((p) => ({ ...p, alt: e.target.value }))} />
            <Feld label="Neues Passwort" type="password" value={pw.neu} onChange={(e) => setPw((p) => ({ ...p, neu: e.target.value }))} />
            <Feld label="Neues Passwort wiederholen" type="password" value={pw.neu2} onChange={(e) => setPw((p) => ({ ...p, neu2: e.target.value }))} />
            <Button variante="outline" disabled={!pw.alt || !pw.neu} onClick={passwortAendern}>Passwort ändern</Button>
          </div>
        </Karte>

        <Karte titel="Konto löschen" className="lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-xl text-sm text-ink-600">Alle Anfragen, Inserate und Nachrichten werden unwiderruflich gelöscht.</p>
            <Button variante="danger" icon={<Trash2 className="size-4" />} onClick={() => setLoeschen(true)}>Konto löschen</Button>
          </div>
        </Karte>
      </div>

      <Modal offen={loeschen} onClose={() => setLoeschen(false)} titel="Konto wirklich löschen?"
        fuss={<><Button variante="ghost" onClick={() => setLoeschen(false)}>Abbrechen</Button><Button variante="danger" disabled={bestaetigung.toLowerCase() !== 'löschen'} onClick={() => { setLoeschen(false); setBestaetigung(''); toast('In der Vorschau wird nichts gelöscht', 'info') }}>Endgültig löschen</Button></>}>
        <div className="space-y-4">
          <p className="text-sm text-ink-600">Das kann nicht rückgängig gemacht werden. Tippe zur Bestätigung das Wort <b>löschen</b>.</p>
          <Feld label="Bestätigung" value={bestaetigung} onChange={(e) => setBestaetigung(e.target.value)} />
        </div>
      </Modal>
    </PortalSeite>
  )
}
