/* K5: Nachrichten im Verkäuferkonto. Spezifikation: planung/BAUPLAN.md, Abschnitt K5. */
import { PortalSeite } from '@/components/layout/Portal'
import { Postfach } from '@/components/portal/Postfach'
import { useSession } from '@/store/session'

export default function Nachrichten() {
  const s = useSession()
  return (
    <PortalSeite titel="Nachrichten" untertitel="Alle Unterhaltungen mit Händlern und Interessenten">
      <Postfach nutzerId={s.nutzerId!} leadLink={(id) => `/konto/anfragen/${id}`} />
    </PortalSeite>
  )
}
