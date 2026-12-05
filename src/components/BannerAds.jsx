import { useEffect, useState } from 'react'

// Shared banner advertisement script URL. Loaded exactly once per page load.
// The provider's integration targets ONE specific container ID:
//   container-933d5f0067c1367c92b417b9cf08d864
// The script looks up its container via getElementById with this exact ID.
// This single script URL supports a single banner placement per page load.
// It does not provide a multi-placement API for independent container IDs.
// Two real banner ads per APK card x every card requires additional placement
// IDs / script URLs from the provider.
const BANNER_SCRIPT_SRC = 'https://bellnewyork.org/21/933d5f0067c1367c92b417b9cf08d864'
const BANNER_CONTAINER_ID = 'container-933d5f0067c1367c92b417b9cf08d864'

// Module-level guards so the external script and its container are each
// emitted exactly once per page load, even when BannerAds mounts for
// multiple APK cards in the same render.
let bannerScriptLoaded = false
let bannerContainerInserted = false

export default function BannerAds() {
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

  // Emit the provider's exact container ID once per page so the script can
  // find it via getElementById. Using any other ID means the script cannot
  // find its container and no ad renders. Emitting this ID on every card
  // would create duplicate HTML IDs (invalid) and getElementById returns
  // only the first match anyway.
  const [renderContainer] = useState(() => {
    if (bannerContainerInserted) return false
    bannerContainerInserted = true
    return true
  })

  return (
    <div style={bannerWrapperStyle}>
      {renderContainer && (
        <div id={BANNER_CONTAINER_ID} style={bannerContainerStyle} />
      )}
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
