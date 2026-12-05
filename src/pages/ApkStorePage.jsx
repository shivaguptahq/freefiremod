import { useEffect, useRef, useState } from 'react'
import ApkStoreCard from '../components/ApkStoreCard.jsx'
import Breadcrumbs from '../components/Breadcrumbs.jsx'
import { fetchApkStore, getCachedApks } from '../data/apkStore.js'
import { useDocumentMeta } from '../components/useDocumentMeta.js'
import useViewportWidth from '../components/useViewportWidth.js'
import { apkColors, getApkLayout } from '../components/apkStoreStyles.js'
import { breadcrumbSchema } from '../seo/schema.js'
import { useStructuredData } from '../seo/useStructuredData.js'

export default function ApkStorePage() {
  const [apps, setApps] = useState(() => getCachedApks() ?? [])
  const [loading, setLoading] = useState(() => !getCachedApks())
  const [error, setError] = useState('')
  const width = useViewportWidth()
  const { isTiny, isDesktop } = getApkLayout(width)
  const listRef = useRef(null)
  const scrolledRef = useRef(false)

  const breadcrumbItems = [
    { name: 'Home', path: '/' },
    { name: 'APK Store', path: '/apk-store' },
  ]

  useDocumentMeta(
    'Free Fire APK Store – Gaming Tool Listings',
    'Browse gaming APK listings with version, file size and last-updated details for each app. Review the details and risks before installing anything.',
    '/apk-store',
  )
  useStructuredData([breadcrumbSchema(breadcrumbItems)])

  useEffect(() => {
    let active = true
    fetchApkStore()
      .then((data) => {
        if (!active) return
        setApps(data)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err instanceof Error ? err.message : 'Unable to load APK listings.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  // Automatically scroll to the last application card when the store page
  // loads. Runs once after the list has rendered; does not repeat after the
  // user manually scrolls.
  useEffect(() => {
    if (loading || error || apps.length === 0 || scrolledRef.current) return
    const frame = requestAnimationFrame(() => {
      const cards = listRef.current?.querySelectorAll('article')
      if (cards && cards.length > 0) {
        const lastCard = cards[cards.length - 1]
        lastCard.scrollIntoView({ behavior: 'smooth', block: 'start' })
        scrolledRef.current = true
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [apps, loading, error])

  const pageStyle = {
    width: '100%',
    minWidth: 0,
    padding: `calc(var(--nav-height, 80px) + 1rem) ${isTiny ? '0.85rem' : '1rem'} 1.25rem`,
    boxSizing: 'border-box',
  }
  const wrapStyle = {
    width: '100%',
    maxWidth: isDesktop ? 1040 : 960,
    margin: '0 auto',
    minWidth: 0,
  }
  const headingStyle = { margin: 0, color: apkColors.text, fontSize: 'clamp(1.5rem, 4vw, 2rem)', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.15 }
  const introStyle = { margin: '0.4rem 0 1rem', color: apkColors.secondary, fontSize: '0.95rem', lineHeight: 1.5 }
  const listStyle = { display: 'grid', gap: '0.85rem', minWidth: 0 }
  const stateStyle = { margin: '0.42rem 0 0', color: apkColors.secondary, fontSize: '0.9rem', lineHeight: 1.5 }
  const errorStyle = { ...stateStyle, color: apkColors.error }

  return (
    <main style={pageStyle}>
      <div style={wrapStyle}>
        <Breadcrumbs items={breadcrumbItems} />
        <h1 style={headingStyle}>Free Fire APK Store</h1>
        <p style={introStyle}>Browse gaming app listings with version, file size and last-updated details.</p>
        {loading ? <p style={stateStyle} role="status">Loading applications…</p> : null}
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {!loading && !error ? (
          <div ref={listRef} style={listStyle} aria-label="Application listings">
            {apps.map((app) => (
              <ApkStoreCard key={app.slug} app={app} />
            ))}
          </div>
        ) : null}
      </div>
    </main>
  )
}
