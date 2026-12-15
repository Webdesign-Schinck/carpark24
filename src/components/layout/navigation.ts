/* Zentrale Navigation. Neue Seiten hier und in src/App.tsx eintragen. */
import {
  LayoutDashboard, Inbox, KanbanSquare, CalendarDays, CarFront, Receipt, Package, Settings, MessagesSquare, Users, Building2,
  Shuffle, ShieldCheck, BarChart3, ScrollText, FileText, Heart, UserRound, type LucideIcon,
} from 'lucide-react'
import type { Rolle } from '@/data/types'

export const HAUPTNAV = [
  { to: '/verkaufen', label: 'Auto verkaufen' },
  { to: '/boerse', label: 'Fahrzeugbörse' },
  { to: '/so-funktionierts', label: "So funktioniert's" },
  { to: '/fuer-haendler', label: 'Für Händler' },
  { to: '/preise', label: 'Preise' },
]

export interface PortalLink { to: string; label: string; icon: LucideIcon; ende?: boolean; zaehler?: 'leads' | 'nachrichten' | 'moderation' | 'pool' }

export const PORTAL_NAV: Record<Exclude<Rolle, 'besucher'>, { titel: string; basis: string; gruppen: { titel?: string; links: PortalLink[] }[] }> = {
  privat: {
    titel: 'Mein Konto',
    basis: '/konto',
    gruppen: [
      { links: [
        { to: '/konto', label: 'Übersicht', icon: LayoutDashboard, ende: true },
        { to: '/konto/anfragen', label: 'Verkaufsanfragen', icon: FileText },
        { to: '/konto/inserate', label: 'Meine Inserate', icon: CarFront },
        { to: '/konto/nachrichten', label: 'Nachrichten', icon: MessagesSquare, zaehler: 'nachrichten' },
        { to: '/merkliste', label: 'Merkliste', icon: Heart },
        { to: '/konto/profil', label: 'Profil', icon: UserRound },
      ] },
    ],
  },
  haendler: {
    titel: 'Händlerportal',
    basis: '/portal',
    gruppen: [
      { links: [
        { to: '/portal', label: 'Dashboard', icon: LayoutDashboard, ende: true },
        { to: '/portal/leads', label: 'Ankauf-Leads', icon: Inbox, zaehler: 'leads' },
        { to: '/portal/pipeline', label: 'Pipeline', icon: KanbanSquare },
        { to: '/portal/termine', label: 'Termine', icon: CalendarDays },
        { to: '/portal/nachrichten', label: 'Nachrichten', icon: MessagesSquare, zaehler: 'nachrichten' },
      ] },
      { titel: 'Bestand', links: [
        { to: '/portal/bestand', label: 'Inserate', icon: CarFront },
      ] },
      { titel: 'Konto', links: [
        { to: '/portal/abrechnung', label: 'Abrechnung', icon: Receipt },
        { to: '/portal/paket', label: 'Paket', icon: Package },
        { to: '/portal/einstellungen', label: 'Einstellungen', icon: Settings },
      ] },
    ],
  },
  admin: {
    titel: 'Administration',
    basis: '/admin',
    gruppen: [
      { links: [
        { to: '/admin', label: 'Cockpit', icon: LayoutDashboard, ende: true },
        { to: '/admin/leads', label: 'Leads', icon: Inbox, zaehler: 'pool' },
        { to: '/admin/verteilung', label: 'Lead-Verteilung', icon: Shuffle },
        { to: '/admin/statistiken', label: 'Statistiken', icon: BarChart3 },
      ] },
      { titel: 'Netzwerk', links: [
        { to: '/admin/haendler', label: 'Händler', icon: Building2 },
        { to: '/admin/nutzer', label: 'Nutzer', icon: Users },
        { to: '/admin/inserate', label: 'Inserate prüfen', icon: ShieldCheck, zaehler: 'moderation' },
      ] },
      { titel: 'Geld', links: [
        { to: '/admin/abrechnung', label: 'Provisionen', icon: Receipt },
        { to: '/admin/pakete', label: 'Pakete und Preise', icon: Package },
      ] },
      { titel: 'System', links: [
        { to: '/admin/einstellungen', label: 'Einstellungen', icon: Settings },
        { to: '/admin/protokoll', label: 'Protokoll', icon: ScrollText },
      ] },
    ],
  },
}

export const STARTSEITE_JE_ROLLE: Record<Rolle, string> = { besucher: '/', privat: '/konto', haendler: '/portal', admin: '/admin' }
