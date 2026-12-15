/* Platzhalter für Seiten, die noch gebaut werden. Wird Seite für Seite ersetzt. */
import { Hammer } from 'lucide-react'
import { Seitenkopf } from '@/components/layout/Site'
import { PortalSeite } from '@/components/layout/Portal'
import { Button, Leer } from '@/components/ui'

export function Platzhalter({ titel, bauplan, hell, portal }: { titel: string; bauplan: string; hell?: boolean; portal?: boolean }) {
  if (portal)
    return (
      <PortalSeite titel={titel}>
        <Leer icon={<Hammer className="size-6" />} titel="Dieser Bereich wird gerade gebaut" text={`Bauplan-Abschnitt ${bauplan}. In der fertigen Vorschau ist hier alles klickbar.`} />
      </PortalSeite>
    )
  return (
    <Seitenkopf hell={hell} eyebrow={`Bauplan ${bauplan}`} titel={titel} text="Diese Seite wird gerade gebaut. In der fertigen Vorschau ist hier alles klickbar.">
      <div className="mt-8 flex gap-3">
        <Button to="/" variante={hell ? 'dark' : 'light'}>Zur Startseite</Button>
        <Button to="/boerse" variante={hell ? 'outline' : 'outline-dark'}>Zur Börse</Button>
      </div>
    </Seitenkopf>
  )
}
