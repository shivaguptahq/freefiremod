import { useEffect, useRef, useState } from 'react'
import { DownloadIcon, CloseIcon } from './Icons.jsx'
import { DIRECT_LINK_URL } from './adManager.js'

// Shared direct-link advertisement URL, configured once in
// src/components/adManager.js (AD_PLAN.sources.smartlink).
// Used by every APK detail page identically.
const WAIT_SECONDS = 30
const UNLOCK_WINDOW_SECONDS = 5
const TOTAL_WINDOW_SECONDS = WAIT_SECONDS + UNLOCK_WINDOW_SECONDS

function unlockKey(slug) {
  return `apk_unlock_${slug}`
}

function readClickedAt(slug) {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(unlockKey(slug))
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed.clickedAt === 'number' ? parsed.clickedAt : null
  } catch {
    return null
  }
}

function writeClickedAt(slug, ts) {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(unlockKey(slug), JSON.stringify({ clickedAt: ts }))
  } catch {
    // localStorage unavailable: unlock state not persisted
  }
}

// Derive the session phase purely from the stored clickedAt timestamp.
// - initial : no ad click yet
// - waiting : ad clicked, 30-second requirement not yet met
// - unlocked: 30-second requirement met, 5-second download window active
// - expired : 5-second window elapsed; user must click the ad again
function getSession(clickedAt) {
  if (!clickedAt) return { phase: 'initial', clickedAt: null, elapsed: 0 }
  const elapsed = Date.now() - clickedAt
  if (elapsed < WAIT_SECONDS * 1000) {
    return { phase: 'waiting', clickedAt, elapsed }
  }
  if (elapsed < TOTAL_WINDOW_SECONDS * 1000) {
    return { phase: 'unlocked', clickedAt, elapsed }
  }
  return { phase: 'expired', clickedAt, elapsed }
}

export default function DownloadContinueButton({ compact = false, slug }) {
  const [clickedAt, setClickedAt] = useState(() => readClickedAt(slug))
  // Forces a re-render every second while there is an active session so the
  // UI transitions: waiting -> unlocked -> expired at the exact right moments.
  const [_tick, setTick] = useState(0)
  // Transient guard: prevents duplicate ad opens from a single / rapid double
  // click. Reset after 1 second. Does NOT permanently disable the button.
  const isProcessingRef = useRef(false)

  const session = getSession(clickedAt)
  const unlocked = session.phase === 'unlocked'
  const waiting = session.phase === 'waiting'

  // Keep the displayed remaining time accurate while the session is active.
  useEffect(() => {
    if (!clickedAt) return undefined
    if (session.phase === 'expired') return undefined
    const timer = setInterval(() => setTick((t) => t + 1), 1000)
    return () => clearInterval(timer)
  }, [clickedAt, session.phase])

  const remainingWaitSeconds = Math.max(0, WAIT_SECONDS - Math.ceil(session.elapsed / 1000))

  const baseStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.45rem',
    minHeight: compact ? 38 : 48,
    width: '100%',
    maxWidth: 420,
    padding: compact ? '0.62rem 0.9rem' : '0.72rem 1rem',
    borderRadius: 999,
    border: '1px solid transparent',
    font: 'inherit',
    fontSize: compact ? '0.88rem' : '0.92rem',
    fontWeight: 700,
    lineHeight: 1,
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    boxSizing: 'border-box',
    cursor: 'pointer',
    background: '#2563eb',
    color: '#f8fafc',
    transition: 'filter 160ms ease, transform 160ms ease',
  }
  const wrapStyle = { width: '100%', minWidth: 0 }
  const hintStyle = {
    margin: '0.45rem 0 0',
    fontSize: '0.78rem',
    lineHeight: 1.35,
    color: '#cbd5e1',
    textAlign: 'center',
    maxWidth: 420,
  }

  const overlayStyle = {
    position: 'fixed',
    inset: 0,
    background: 'rgba(2, 6, 23, 0.45)',
    backdropFilter: 'blur(4px)',
    WebkitBackdropFilter: 'blur(4px)',
    zIndex: 60,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '1rem',
    opacity: 1,
    visibility: 'visible',
    pointerEvents: 'auto',
    transition: 'opacity 220ms ease',
  }
  const cardStyle = {
    background: '#0b1933',
    border: `1px solid ${'rgba(148, 163, 184, 0.14)'}`,
    borderRadius: 16,
    padding: '1.1rem 1.15rem',
    width: 'min(100%, 360px)',
    boxSizing: 'border-box',
    boxShadow: '0 20px 40px rgba(2, 6, 23, 0.5)',
    zIndex: 61,
    transform: 'scale(1)',
    opacity: 1,
    visibility: 'visible',
    pointerEvents: 'auto',
    transition: 'opacity 220ms ease, transform 220ms ease, visibility 220ms ease',
  }
  const headerStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '0.6rem',
    minWidth: 0,
  }
  const modalTitleStyle = {
    margin: 0,
    color: '#f8fafc',
    fontSize: '1.05rem',
    fontWeight: 800,
    letterSpacing: '-0.02em',
    lineHeight: 1.25,
  }
  const closeStyle = {
    background: 'transparent',
    border: 'none',
    color: '#71829f',
    cursor: 'pointer',
    padding: '0.1rem',
    lineHeight: 1,
    fontSize: '1.35rem',
    borderRadius: 8,
    transition: 'color 160ms ease, background 160ms ease',
  }
  const descStyle = {
    margin: '0 0 0.5rem',
    color: '#cbd5e1',
    fontSize: '0.88rem',
    lineHeight: 1.5,
  }
  const instructionStyle = {
    margin: 0,
    color: '#a8b5cc',
    fontSize: '0.82rem',
    lineHeight: 1.5,
  }
  const primaryStyle = {
    display: 'block',
    width: '100%',
    marginTop: '0.85rem',
    borderRadius: 999,
    border: 'none',
    background: '#2563eb',
    color: '#f8fafc',
    font: 'inherit',
    fontSize: '0.92rem',
    fontWeight: 700,
    lineHeight: 1,
    padding: '0.72rem 1rem',
    cursor: 'pointer',
    transition: 'filter 160ms ease, transform 160ms ease',
  }

  function scrollToRealDownload() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return
    const target = document.getElementById('real-download')
    if (!target) return
    const reduceMotion =
      typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    try {
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
    } catch {
      target.scrollIntoView()
    }
    const focusable = target.querySelector('a,button,[tabindex]:not([tabindex="-1"])')
    if (focusable && typeof focusable.focus === 'function') {
      try {
        focusable.focus({ preventScroll: true })
      } catch {
        focusable.focus()
      }
    }
  }

  // Modal visibility state. Kept separate from session so opening/closing the
  // popup never starts or modifies the countdown.
  const [modalOpen, setModalOpen] = useState(false)

  function closeModal() {
    setModalOpen(false)
  }

  // Opens the shared direct-link advertisement URL synchronously inside the user
  // click event (avoids popup blockers), records the advertisement click
  // timestamp, then closes the popup. The button is never permanently disabled;
  // only a 1-second transient guard prevents duplicate opens from one click.
  function handleVisit() {
    if (isProcessingRef.current) return
    isProcessingRef.current = true
    setTimeout(() => {
      isProcessingRef.current = false
    }, 1000)

    const now = Date.now()
    writeClickedAt(slug, now)
    setClickedAt(now)

    try {
      window.open(DIRECT_LINK_URL, '_blank', 'noopener,noreferrer')
    } catch {
      // Popup blocked or window.open failed; timestamp already recorded.
    }

    closeModal()
  }

  function handleDownloadClick() {
    if (unlocked) {
      // Unlocked: scroll to the original actual download button.
      scrollToRealDownload()
      return
    }
    // Locked / expired / initial: open the popup. No ad triggered, no timer.
    setModalOpen(true)
  }

  const buttonLabel = unlocked ? 'DOWNLOAD APK' : 'UNLOCK APK'

  return (
    <div style={wrapStyle}>
      <button
        type="button"
        style={baseStyle}
        aria-label={unlocked ? 'Download APK' : 'Unlock APK'}
        onClick={handleDownloadClick}
        onMouseEnter={(e) => { e.currentTarget.style.filter = 'brightness(1.06)' }}
        onMouseLeave={(e) => { e.currentTarget.style.filter = 'none' }}
      >
        <DownloadIcon size={compact ? 16 : 18} />
        <span>{buttonLabel}</span>
      </button>
      {waiting && (
        <p style={hintStyle}>
          Please wait {remainingWaitSeconds} more seconds to unlock this application.
        </p>
      )}
      {!waiting && !unlocked && (
        <p style={hintStyle}>Click to start the 30-second unlock.</p>
      )}
      {modalOpen && (
        <div
          style={overlayStyle}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal()
          }}
          role="dialog"
          aria-modal="true"
        >
          <div style={cardStyle} onClick={(event) => event.stopPropagation()}>
            <div style={headerStyle}>
              <h2 style={modalTitleStyle}>Unlock This Application</h2>
              <button
                type="button"
                style={closeStyle}
                onClick={closeModal}
                aria-label="Close unlock popup"
              >
                <CloseIcon size={20} />
              </button>
            </div>
            <p style={descStyle}>Click on the sponsored ad below and wait 30 seconds to unlock this application.</p>
            <p style={instructionStyle}>Return to this page after 30 seconds to unlock your APK download.</p>
            <button
              type="button"
              style={primaryStyle}
              onClick={handleVisit}
              onMouseEnter={(e) => { e.currentTarget.style.filter = 'brightness(1.06)' }}
              onMouseLeave={(e) => { e.currentTarget.style.filter = 'none' }}
            >
              VISIT SPONSORED AD & UNLOCK APK
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
