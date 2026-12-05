import { useEffect } from 'react'

// Shared banner advertisement script URL. Loaded exactly once per page load
// across every BannerAds instance via the module-level flag below.
const BANNER_SCRIPT_SRC = 'https://bellnewyork.org/21/933d5f0067c1367c92b417b9cf08d864'

// Module-level guard so the external script is injected exactly once per page
// load, even when BannerAds mounts for multiple APK cards in the same render.
let bannerScriptLoaded = false

export default function BannerAds({ appSlug }) {
  // Load the banner script exactly once per page load.
  useEffect(() => {
    if (bannerScriptLoaded) return
    bannerScriptLoaded = true
    const script = document.createElement('script')
    script.async = true
    script.setAttribute('fetchpriority', 'high')
    script.setAttribute('data-cfasync', 'false')
    script.src = BANNER_SCRIPT_SRC
    document.head.appendChild(script)
  }, [])

  // Each APK card gets its own pair of vertically-stacked banner containers
  // with unique IDs derived from the app slug. No duplicate HTML IDs across
  // cards, and no duplicate container IDs on the page.
  const safeSlug = String(appSlug).replace(/[^a-zA-Z0-9_-]/g, '-')
  const slotId1 = `banner-${safeSlug}-1`
  const slotId2 = `banner-${safeSlug}-2`

  return (
    <div style={bannerWrapperStyle}>
      <div id={slotId1} style={bannerContainerStyle} />
      <div id={slotId2} style={bannerContainerStyle} />
    </div>
  )
}

const bannerWrapperStyle = {
  marginTop: '12px',
  marginBottom: '16px',
  width: '100%',
}
const bannerContainerStyle = {
  display: 'block',
  width: '100%',
  minHeight: '280px',
}
