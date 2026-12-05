import { useEffect, useState } from 'react'

// Shared banner advertisement script URL. Loaded exactly once per page load.
// The provider's integration targets ONE specific container ID:
//   container-933d5f0067c1367c92b417b9cf08d864
// This single script URL supports a single banner placement per page load.
// It does not provide a multi-placement API for independent container IDs.
const BANNER_SCRIPT_SRC = 'https://bellnewyork.org/21/933d5f0067c1367c92b417b9cf08d864'
const BANNER_CONTAINER_ID = 'container-933d5f0067c1367c92b417b9cf08d864'

// Module-level guard so the external script is injected exactly once per page
// load, even when BannerAds mounts for multiple APK cards in the same render.
const bannerScriptLoaded = new Set()

// Module-level flag so the provider's container ID is emitted exactly once per
// page. HTML IDs must be unique; emitting this ID on every APK card would be
// invalid and only the first match would receive an ad anyway.
let bannerContainerInserted = false

export default function BannerAds() {
  // Load the banner script exactly once per page load.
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

  // Emit the provider's exact container ID once per page so the script can
  // find it via getElementById. Subsequent APK cards do not re-emit it.
  const [shown] = useState(() => {
    if (bannerContainerInserted) return false
    bannerContainerInserted = true
    return true
  })

  return (
    <div style={bannerWrapperStyle}>
      {shown && <div id={BANNER_CONTAINER_ID} style={bannerContainerStyle} />}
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
