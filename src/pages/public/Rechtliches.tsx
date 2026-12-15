/* W9: Impressum, Datenschutz, AGB als Platzhaltertexte. Echte Rechtstexte liefert ein Anwalt oder Generator (z. B. eRecht24). */
import { Seitenkopf } from '@/components/layout/Site'

const TEXTE = {
  impressum: { titel: 'Impressum', text: 'Angaben gemäß § 5 DDG folgen vor dem Livegang. Diese Vorschau ist ein Entwurf von Webdesign Schinck, alle Firmen und Personen sind erfunden.' },
  datenschutz: { titel: 'Datenschutz', text: 'Die Datenschutzerklärung wird vor dem Livegang von einer Fachperson erstellt. Diese Vorschau speichert Demo-Daten ausschließlich lokal in deinem Browser und sendet nichts an einen Server.' },
  agb: { titel: 'AGB', text: 'Nutzungsbedingungen für Verkäufer, Käufer und Händler, inklusive Vermittlungs- und Provisionsregeln, werden vor dem Livegang rechtlich geprüft erstellt.' },
}

export default function Rechtliches({ art }: { art: keyof typeof TEXTE }) {
  const t = TEXTE[art]
  return <Seitenkopf eyebrow="Rechtliches" titel={t.titel} text={t.text} />
}
