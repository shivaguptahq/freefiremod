import { useEffect, useState } from 'react'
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
import { loadPopunderOnce, loadInPagePushOnce, loadVignetteOnce, isPushAnswered } from './components/adManager.js'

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

function AdLoader() {
  const { pathname } = useLocation()
  const [pushAnswered, setPushAnswered] = useState(isPushAnswered())

  useEffect(() => {
    const handler = () => setPushAnswered(true)
    window.addEventListener('ads:push-answered', handler)
    return () => window.removeEventListener('ads:push-answered', handler)
  }, [])

  useEffect(() => {
    if (!pushAnswered) return
    const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '') || '/'
    const isStoreListing = normalized === '/apk-store'
    const isAppDetail = /^\/apk-store\/[^/]+$/.test(normalized)

    loadPopunderOnce()
    loadInPagePushOnce()
    if (isStoreListing || isAppDetail) loadVignetteOnce()
  }, [pathname, pushAnswered])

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