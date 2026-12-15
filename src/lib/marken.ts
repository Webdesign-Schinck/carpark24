/* Marken mit Original-Logo (public/img/marken). Die Logos dienen nur zur Kennzeichnung der Marke. */
import { asset } from '@/lib/format'

const SLUG: Record<string, string> = {
  Audi: 'audi', BMW: 'bmw', 'Mercedes-Benz': 'mercedes-benz', Volkswagen: 'volkswagen', Opel: 'opel', Ford: 'ford', Skoda: 'skoda',
  Seat: 'seat', Cupra: 'cupra', Toyota: 'toyota', Tesla: 'tesla', Hyundai: 'hyundai', Kia: 'kia', Porsche: 'porsche', MINI: 'mini',
  Fiat: 'fiat', Renault: 'renault', Peugeot: 'peugeot', Volvo: 'volvo', Mazda: 'mazda', Nissan: 'nissan', Dacia: 'dacia', 'Citroën': 'citroen', Smart: 'smart',
}

/** Reihenfolge nach Beliebtheit beim Ankauf in Deutschland (Demo) */
export const BELIEBTE_MARKEN = ['Volkswagen', 'Mercedes-Benz', 'BMW', 'Audi', 'Opel', 'Ford', 'Skoda', 'Seat', 'Toyota', 'Hyundai', 'Kia', 'Renault', 'Porsche', 'Tesla', 'Peugeot', 'Volvo']

export const logoVon = (marke: string) => (SLUG[marke] ? asset(`img/marken/${SLUG[marke]}.png`) : undefined)
export const kurzName = (marke: string) => (marke === 'Mercedes-Benz' ? 'Mercedes' : marke === 'Volkswagen' ? 'VW' : marke)
