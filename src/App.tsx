/* =========================================================
   CarPark24 App: Routing und globale Effekte.
   Neue Seite: Datei in src/pages anlegen, hier als lazy-Import und Route eintragen,
   bei Portalseiten zusätzlich in components/layout/navigation.ts.
   HashRouter, damit GitHub Pages ohne Server-Rewrites funktioniert.
   ========================================================= */
import { lazy, Suspense } from 'react'
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { SiteLayout } from '@/components/layout/Site'
import { PortalLayout } from '@/components/layout/Portal'
import { DemoLeiste } from '@/components/layout/DemoLeiste'
import { SmoothScroll, ScrollToTop, ScrollProgress, CustomCursor, RouteCurtain } from '@/components/motion/global'
import { SessionProvider } from '@/store/session'
import { ToastProvider } from '@/store/toast'

const Startseite = lazy(() => import('@/pages/public/Startseite'))
const Rechtliches = lazy(() => import('@/pages/public/Rechtliches'))
const NichtGefunden = lazy(() => import('@/pages/public/NichtGefunden'))
const HaendlerDashboard = lazy(() => import('@/pages/haendler/Dashboard'))
const PublicVerkaufen = lazy(() => import('@/pages/public/Verkaufen'))
const PublicVerkaufenDanke = lazy(() => import('@/pages/public/VerkaufenDanke'))
const PublicSoFunktionierts = lazy(() => import('@/pages/public/SoFunktionierts'))
const PublicFuerHaendler = lazy(() => import('@/pages/public/FuerHaendler'))
const PublicPreise = lazy(() => import('@/pages/public/Preise'))
const PublicUeberUns = lazy(() => import('@/pages/public/UeberUns'))
const PublicKontakt = lazy(() => import('@/pages/public/Kontakt'))
const BoerseBoerse = lazy(() => import('@/pages/boerse/Boerse'))
const BoerseFahrzeugDetail = lazy(() => import('@/pages/boerse/FahrzeugDetail'))
const BoerseMerkliste = lazy(() => import('@/pages/boerse/Merkliste'))
const BoerseHaendlerverzeichnis = lazy(() => import('@/pages/boerse/Haendlerverzeichnis'))
const BoerseHaendlerProfil = lazy(() => import('@/pages/boerse/HaendlerProfil'))
const BoerseInserieren = lazy(() => import('@/pages/boerse/Inserieren'))
const KontoLogin = lazy(() => import('@/pages/konto/Login'))
const KontoRegistrieren = lazy(() => import('@/pages/konto/Registrieren'))
const KontoHaendlerRegistrieren = lazy(() => import('@/pages/konto/HaendlerRegistrieren'))
const KontoUebersicht = lazy(() => import('@/pages/konto/Uebersicht'))
const KontoAnfragen = lazy(() => import('@/pages/konto/Anfragen'))
const KontoAnfrageDetail = lazy(() => import('@/pages/konto/AnfrageDetail'))
const KontoInserate = lazy(() => import('@/pages/konto/Inserate'))
const KontoNachrichten = lazy(() => import('@/pages/konto/Nachrichten'))
const KontoProfil = lazy(() => import('@/pages/konto/Profil'))
const HaendlerLeads = lazy(() => import('@/pages/haendler/Leads'))
const HaendlerLeadDetail = lazy(() => import('@/pages/haendler/LeadDetail'))
const HaendlerPipeline = lazy(() => import('@/pages/haendler/Pipeline'))
const HaendlerTermine = lazy(() => import('@/pages/haendler/Termine'))
const HaendlerNachrichten = lazy(() => import('@/pages/haendler/Nachrichten'))
const HaendlerBestand = lazy(() => import('@/pages/haendler/Bestand'))
const HaendlerInseratBearbeiten = lazy(() => import('@/pages/haendler/InseratBearbeiten'))
const HaendlerAbrechnung = lazy(() => import('@/pages/haendler/Abrechnung'))
const HaendlerPaket = lazy(() => import('@/pages/haendler/Paket'))
const HaendlerEinstellungen = lazy(() => import('@/pages/haendler/Einstellungen'))
const AdminCockpit = lazy(() => import('@/pages/admin/Cockpit'))
const AdminLeads = lazy(() => import('@/pages/admin/Leads'))
const AdminLeadDetail = lazy(() => import('@/pages/admin/LeadDetail'))
const AdminVerteilung = lazy(() => import('@/pages/admin/Verteilung'))
const AdminStatistiken = lazy(() => import('@/pages/admin/Statistiken'))
const AdminHaendler = lazy(() => import('@/pages/admin/Haendler'))
const AdminHaendlerDetail = lazy(() => import('@/pages/admin/HaendlerDetail'))
const AdminNutzer = lazy(() => import('@/pages/admin/Nutzer'))
const AdminInserate = lazy(() => import('@/pages/admin/Inserate'))
const AdminAbrechnung = lazy(() => import('@/pages/admin/Abrechnung'))
const AdminPakete = lazy(() => import('@/pages/admin/Pakete'))
const AdminEinstellungen = lazy(() => import('@/pages/admin/Einstellungen'))
const AdminProtokoll = lazy(() => import('@/pages/admin/Protokoll'))

const PORTAL_PFADE = ['/konto', '/portal', '/admin']

function Effekte() {
  const { pathname } = useLocation()
  const imPortal = PORTAL_PFADE.some((p) => pathname === p || pathname.startsWith(p + '/'))
  return (
    <>
      <SmoothScroll aktiv={!imPortal} />
      <ScrollToTop />
      {!imPortal && <ScrollProgress />}
      {!imPortal && <CustomCursor />}
      <RouteCurtain />
    </>
  )
}

function Laden() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950">
      <span className="size-10 animate-spin rounded-full border-4 border-brand-500 border-r-transparent" />
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <SessionProvider>
        <ToastProvider>
          <Effekte />
          <Suspense fallback={<Laden />}>
            <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<Startseite />} />
          <Route path="/verkaufen" element={<PublicVerkaufen />} />
          <Route path="/verkaufen/danke/:id" element={<PublicVerkaufenDanke />} />
          <Route path="/so-funktionierts" element={<PublicSoFunktionierts />} />
          <Route path="/fuer-haendler" element={<PublicFuerHaendler />} />
          <Route path="/preise" element={<PublicPreise />} />
          <Route path="/ueber-uns" element={<PublicUeberUns />} />
          <Route path="/kontakt" element={<PublicKontakt />} />
          <Route path="/impressum" element={<Rechtliches art="impressum" />} />
          <Route path="/datenschutz" element={<Rechtliches art="datenschutz" />} />
          <Route path="/agb" element={<Rechtliches art="agb" />} />
          <Route path="*" element={<NichtGefunden />} />
        </Route>
        <Route element={<SiteLayout hell />}>
          <Route path="/boerse" element={<BoerseBoerse />} />
          <Route path="/fahrzeug/:id" element={<BoerseFahrzeugDetail />} />
          <Route path="/merkliste" element={<BoerseMerkliste />} />
          <Route path="/haendler" element={<BoerseHaendlerverzeichnis />} />
          <Route path="/haendler/:slug" element={<BoerseHaendlerProfil />} />
          <Route path="/inserieren" element={<BoerseInserieren />} />
        </Route>
        <Route element={<SiteLayout hell ohneKontakt />}>
          <Route path="/login" element={<KontoLogin />} />
          <Route path="/registrieren" element={<KontoRegistrieren />} />
          <Route path="/haendler-registrieren" element={<KontoHaendlerRegistrieren />} />
        </Route>
        <Route element={<PortalLayout rolle="privat" />}>
          <Route path="/konto" element={<KontoUebersicht />} />
          <Route path="/konto/anfragen" element={<KontoAnfragen />} />
          <Route path="/konto/anfragen/:id" element={<KontoAnfrageDetail />} />
          <Route path="/konto/inserate" element={<KontoInserate />} />
          <Route path="/konto/nachrichten" element={<KontoNachrichten />} />
          <Route path="/konto/profil" element={<KontoProfil />} />
        </Route>
        <Route element={<PortalLayout rolle="haendler" />}>
          <Route path="/portal" element={<HaendlerDashboard />} />
          <Route path="/portal/leads" element={<HaendlerLeads />} />
          <Route path="/portal/leads/:id" element={<HaendlerLeadDetail />} />
          <Route path="/portal/pipeline" element={<HaendlerPipeline />} />
          <Route path="/portal/termine" element={<HaendlerTermine />} />
          <Route path="/portal/nachrichten" element={<HaendlerNachrichten />} />
          <Route path="/portal/bestand" element={<HaendlerBestand />} />
          <Route path="/portal/bestand/:id" element={<HaendlerInseratBearbeiten />} />
          <Route path="/portal/abrechnung" element={<HaendlerAbrechnung />} />
          <Route path="/portal/paket" element={<HaendlerPaket />} />
          <Route path="/portal/einstellungen" element={<HaendlerEinstellungen />} />
        </Route>
        <Route element={<PortalLayout rolle="admin" />}>
          <Route path="/admin" element={<AdminCockpit />} />
          <Route path="/admin/leads" element={<AdminLeads />} />
          <Route path="/admin/leads/:id" element={<AdminLeadDetail />} />
          <Route path="/admin/verteilung" element={<AdminVerteilung />} />
          <Route path="/admin/statistiken" element={<AdminStatistiken />} />
          <Route path="/admin/haendler" element={<AdminHaendler />} />
          <Route path="/admin/haendler/:id" element={<AdminHaendlerDetail />} />
          <Route path="/admin/nutzer" element={<AdminNutzer />} />
          <Route path="/admin/inserate" element={<AdminInserate />} />
          <Route path="/admin/abrechnung" element={<AdminAbrechnung />} />
          <Route path="/admin/pakete" element={<AdminPakete />} />
          <Route path="/admin/einstellungen" element={<AdminEinstellungen />} />
          <Route path="/admin/protokoll" element={<AdminProtokoll />} />
        </Route>
            </Routes>
          </Suspense>
          <DemoLeiste />
        </ToastProvider>
      </SessionProvider>
    </HashRouter>
  )
}
