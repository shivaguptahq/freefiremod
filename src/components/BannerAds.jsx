import { useEffect } from 'react'

// Shared banner advertisement script URL. Loaded exactly once per page load
// across every BannerAds instance via the module-level set below.
const BANNER_SCRIPT_SRC = 'https://bellnewyork.org/21/933d5f0067c1367c92b417b9cf08d864'
const bannerScriptLoaded = new Set()

export default function BannerAds({ appSlug }) {
  // Unique container IDs per placement so duplicate HTML IDs are never emitted.
  // Each APK card gets its own pair of container IDs derived from its slug.
  const safeSlug = String(appSlug).replace(/[^a-zA-Z0-9_-]/g, '-')
  const slotId1 = `banner-${safeSlug}-1`
  const slotId2 = `banner-${safeSlug}-2`

  // Load the external banner script exactly once per page load. Marked in the
  // set synchronously before creating the element to prevent race conditions
  // when multiple BannerAds instances mount in the same render pass.
  useEffect(() => {
    if (bannerScriptLoaded.has(BANNER_SCRIPT_SRC)) return
    bannerScriptLoaded.add(BANNER_SCRIPT_SRC)
    const script = document.createElement('script')
    script.async = true
    script.setAttribute('fetchpriority', 'high')
    script.setAttribute('data-cfasync', 'false')
    script.src = BANNER_SCRIPT_SRC
    document.head.appendChild(script)
  }, [])

  return (
    <div style={bannerRowStyle}>
      <div style={bannerSlotStyle}>
        <div id={slotId1} />
      </div>
      <div style={bannerSlotStyle}>
        <div id={slotId2} />
      </div>
    </div>
  )
}

const bannerRowStyle = {
  display: 'flex',
  gap: '12px',
  marginTop: '12px',
  marginBottom: '16px',
  width: '100%',
}
const bannerSlotStyle = {
  flex: 1,
  minWidth: 0,
}
