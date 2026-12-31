// Centralized ad manager (new provider).
// - Popunder: once per page load.
// - In-page push: once per page load (every page via shared layout).
// - Vignette: store/app pages only, not home.
// - Direct link: https://uplcm.com/4/12608584 (real downloads unaffected).
// - Push notification: opt-in popup; user choice gated via localStorage.

const DIRECT_LINK_URL = 'https://uplcm.com/4/12608584'

const POPUNDER_SRC = 'https://al5sm.com/tag.min.js'
const POPUNDER_ZONE = '12608590'
const INPAGE_PUSH_SRC = 'https://nap5k.com/tag.min.js'
const INPAGE_PUSH_ZONE = '12608594'
const VIGNETTE_SRC = 'https://n6wxm.com/vignette.min.js'
const VIGNETTE_ZONE = '12608596'
const PUSH_SCRIPT_SRC = 'https://5gvci.com/act/files/tag.min.js?z=12608591'

const PUSH_CHOICE_KEY = 'ads:push:choice'
const PUSH_DENY_UNTIL_KEY = 'ads:push:denyUntil'
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000

const loadedSnippets = new Set()

function canUseWindow() {
  return typeof window !== 'undefined' && typeof document !== 'undefined'
}

function runAfterLoad(fn) {
  if (!canUseWindow()) return
  if (typeof fn !== 'function') return
  if (document.readyState === 'complete') {
    setTimeout(fn, 0)
    return
  }
  window.addEventListener('load', () => setTimeout(fn, 0), { once: true })
}

function injectAdScript(id, src, zone) {
  if (!canUseWindow()) return
  if (loadedSnippets.has(id)) return
  loadedSnippets.add(id)
  try {
    const script = document.createElement('script')
    script.src = src
    script.async = true
    script.dataset.zone = zone
    document.body.appendChild(script)
  } catch {
    // provider unavailable; do not break the page
  }
}

function loadScriptOnce(src, attrs = {}) {
  if (!canUseWindow()) return
  if (loadedSnippets.has(src)) return
  loadedSnippets.add(src)
  try {
    const script = document.createElement('script')
    script.src = src
    script.async = true
    for (const [k, v] of Object.entries(attrs)) script.setAttribute(k, v)
    document.head.appendChild(script)
  } catch {
    // provider unavailable; do not break the page
  }
}

function shouldShowPushPopup() {
  if (!canUseWindow()) return false
  try {
    const choice = window.localStorage.getItem(PUSH_CHOICE_KEY)
    if (choice === 'allow' || choice === 'deny') {
      if (choice === 'deny') {
        const until = Number(window.localStorage.getItem(PUSH_DENY_UNTIL_KEY) || 0)
        if (Date.now() < until) return false
        window.localStorage.removeItem(PUSH_CHOICE_KEY)
        window.localStorage.removeItem(PUSH_DENY_UNTIL_KEY)
        return true
      }
      return false
    }
  } catch {
    // storage unavailable
  }
  return true
}

function isPushAnswered() {
  return !shouldShowPushPopup()
}

function recordPushChoice(choice) {
  if (!canUseWindow()) return
  try {
    if (choice === 'allow') {
      window.localStorage.setItem(PUSH_CHOICE_KEY, 'allow')
      loadScriptOnce(PUSH_SCRIPT_SRC, { 'data-cfasync': 'false' })
    } else {
      window.localStorage.setItem(PUSH_CHOICE_KEY, 'deny')
      window.localStorage.setItem(PUSH_DENY_UNTIL_KEY, String(Date.now() + SEVEN_DAYS_MS))
    }
  } catch {
    // storage unavailable
  }
  try {
    window.dispatchEvent(new CustomEvent('ads:push-answered', { detail: { choice } }))
  } catch {
    // ignore
  }
}

function loadPopunderOnce() {
  runAfterLoad(() => injectAdScript('popunder', POPUNDER_SRC, POPUNDER_ZONE))
}

function loadInPagePushOnce() {
  runAfterLoad(() => injectAdScript('inpage-push', INPAGE_PUSH_SRC, INPAGE_PUSH_ZONE))
}

function loadVignetteOnce() {
  runAfterLoad(() => injectAdScript('vignette', VIGNETTE_SRC, VIGNETTE_ZONE))
}

function openDirectLink() {
  if (!canUseWindow()) return false
  try {
    window.open(DIRECT_LINK_URL, '_blank', 'noopener,noreferrer')
  } catch {
    // ignore popup failure
  }
  return true
}

export const adManager = {
  loadPopunderOnce,
  loadInPagePushOnce,
  loadVignetteOnce,
  openDirectLink,
  shouldShowPushPopup,
  isPushAnswered,
  recordPushChoice,
  runAfterLoad,
}

export {
  loadPopunderOnce,
  loadInPagePushOnce,
  loadVignetteOnce,
  openDirectLink,
  shouldShowPushPopup,
  isPushAnswered,
  recordPushChoice,
  runAfterLoad,
}

export const AD_CONFIG = {
  DIRECT_LINK_URL,
  PUSH_SCRIPT_SRC,
  POPUNDER_SRC,
  POPUNDER_ZONE,
  INPAGE_PUSH_SRC,
  INPAGE_PUSH_ZONE,
  VIGNETTE_SRC,
  VIGNETTE_ZONE,
}

export { DIRECT_LINK_URL }
export default adManager