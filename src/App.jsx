import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import SiteLayout from './components/SiteLayout.jsx'
import Home from './pages/Home.jsx'
import ApkStorePage from './pages/ApkStorePage.jsx'
import ApkDetailsPage from './pages/ApkDetailsPage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import ContactPage from './pages/ContactPage.jsx'
import TermsPage from './pages/TermsPage.jsx'
import PrivacyPolicyPage from './pages/PrivacyPolicyPage.jsx'
import DisclaimerPage from './pages/DisclaimerPage.jsx'
import DmcaPage from './pages/DmcaPage.jsx'
import { initBackgroundAudio } from './components/backgroundAudio.js'
import { loadPopunderOnce, loadSocialBarOnce } from './components/adManager.js'

function LegacyStoreRedirect() {
  const { slug } = useParams()
  return <Navigate to={slug ? `/apk-store/${slug}` : '/apk-store'} replace />
}

function SpaRedirect() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const redirect = params.get('p')
    if (!redirect) return
    const base = import.meta.env.BASE_URL.replace(/\/$/, '')
    const path = redirect.startsWith('/') ? redirect : `/${redirect}`
    window.history.replaceState(null, '', `${base}${path}${window.location.hash}`)
  }, [])
  return null
}

// Route-aware ad loader (single decision point).
// Popunder: once per session on "/", "/apk-store" listing, and "/apk-store/:slug" detail.
// Social bar: once per session total on "/", "/apk-store" listing, and detail routes.
function AdLoader() {
  const { pathname } = useLocation()

  useEffect(() => {
    const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '') || '/'
    const isHome = normalized === '/'
    const isStoreListing = normalized === '/apk-store'
    const isAppDetail = /^\/apk-store\/[^/]+$/.test(normalized)

    if (isHome) loadPopunderOnce('home')
    if (isStoreListing) loadPopunderOnce('store')
    if (isAppDetail) loadPopunderOnce('detail')
    if (isHome || isStoreListing || isAppDetail) loadSocialBarOnce()
  }, [pathname])

  return null
}

export function AppRoutes() {
  return (
    <>
      <SpaRedirect />
      <AdLoader />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/apk-store" element={<ApkStorePage />} />
          <Route path="/apk-store/:slug" element={<ApkDetailsPage />} />
          <Route path="/apkstore" element={<LegacyStoreRedirect />} />
          <Route path="/apkstore/:slug" element={<LegacyStoreRedirect />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/disclaimer" element={<DisclaimerPage />} />
          <Route path="/dmca" element={<DmcaPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  )
}

export default function App() {
  useEffect(() => initBackgroundAudio(), [])
  const basename = import.meta.env.BASE_URL

  return (
    <BrowserRouter basename={basename}>
      <AppRoutes />
    </BrowserRouter>
  )
}