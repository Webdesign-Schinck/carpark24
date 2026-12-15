import { Seitenkopf } from '@/components/layout/Site'
import { Button } from '@/components/ui'

export default function NichtGefunden() {
  return (
    <Seitenkopf eyebrow="Fehler 404" titel={'Dieser Parkplatz\nist leer.'} text="Die Seite gibt es nicht oder nicht mehr.">
      <div className="mt-8 flex gap-3">
        <Button to="/" variante="light">Zur Startseite</Button>
        <Button to="/boerse" variante="outline-dark">Fahrzeuge ansehen</Button>
      </div>
    </Seitenkopf>
  )
}
