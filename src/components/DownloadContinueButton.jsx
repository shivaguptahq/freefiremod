import { useEffect, useRef, useState } from 'react'
import { DownloadIcon, CloseIcon } from './Icons.jsx'
import { SMARTLINK_URL } from './adManager.js'

// Direct-link advertisement URL is configured in src/components/adManager.js
// (AD_PLAN.sources.smartlink = https://ardance.org/4/16b41d6a8c2c73210625a87df50eebd2)
// SMARTLINK_URL is the single shared configuration used by every APK detail page.
const UNLOCK_SECONDS = 30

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

function isUnlocked(slug) {
  const clickedAt = readClickedAt(slug)
  if (!clickedAt) return false
  return Date.now() - clickedAt >= UNLOCK_SECONDS * 1000
}

function remainingSeconds(slug) {
  const clickedAt = readClickedAt(slug)
  if (!clickedAt) return UNLOCK_SECONDS
  const remaining = UNLOCK_SECONDS - (Date.now() - clickedAt) / 1000
  return Math.max(0, Math.ceil(remaining))
}

export default function DownloadContinueButton({ compact = false, slug }) {
  const [modalOpen, setModalOpen] = useState(false)
  // `started` reflects whether an unlock session exists for this APK (read from
  // localStorage). It is used only for UI state: showing the disabled
  // "Session in progress…" button and preventing duplicate ad clicks.
  const [started, setStarted] = useState(() => readClickedAt(slug) != null)
  // `countdownStarted` is set to true ONLY when the user clicks the sponsored
  // advertisement button. The countdown timer never starts on page load, popup
  // open, close, or refresh — only on an explicit ad click.
  const [countdownStarted, setCountdownStarted] = useState(false)
  const [remaining, setRemaining] = useState(UNLOCK_SECONDS)

  // Guards against multiple ad openings from a single / rapid double click.
  const isOpeningRef = useRef(false)

  const unlocked = isUnlocked(slug)

  // Countdown display timer: runs ONLY after the user clicks VISIT SPONSORED AD
  // & UNLOCK APK (countdownStarted set in handleVisit). It never starts from a
  // restored session, page load, or popup open/close.
  useEffect(() => {
    if (!countdownStarted || unlocked) return undefined
    const timer = setInterval(() => setRemaining(remainingSeconds(slug)), 1000)
    return () => clearInterval(timer)
  }, [countdownStarted, unlocked, slug])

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
    transform: modalOpen ? 'scale(1)' : 'scale(0.95)',
    opacity: modalOpen ? 1 : 0,
    visibility: modalOpen ? 'visible' : 'hidden',
    pointerEvents: modalOpen ? 'auto' : 'none',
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
  const disabledStyle = {
    ...primaryStyle,
    opacity: 0.6,
    cursor: 'not-allowed',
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

  function closeModal() {
    setModalOpen(false)
  }

  // Opens the shared direct-link advertisement URL synchronously inside the user
  // click event (avoids popup blockers), records the unlock timestamp, then
  // closes the popup. A ref guard prevents multiple opens from one click.
  function handleVisit() {
    if (isOpeningRef.current) return
    isOpeningRef.current = true
    setTimeout(() => {
      isOpeningRef.current = false
    }, 1000)

    // A session is already in progress for this APK: do not re-trigger the ad.
    if (started) {
      closeModal()
      return
    }

    const now = Date.now()
    writeClickedAt(slug, now)
    setStarted(true)
    setCountdownStarted(true)

    // Open the exact shared direct-link URL in a new tab, keeping the original
    // APK page available. openDirectLink() is deliberately NOT used here because
    // its once-per-session cap (ads:directlink) would block the ad on every APK
    // after the first one in a session.
    try {
      window.open(SMARTLINK_URL, '_blank', 'noopener,noreferrer')
    } catch {
      // Popup blocked or window.open failed; the click was still handled.
    }

    closeModal()
  }

  function handleDownloadClick() {
    if (unlocked) {
      scrollToRealDownload()
      return
    }
    // Locked: open the unlock modal. No ad is triggered yet.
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
      {!unlocked && (
        <p style={hintStyle}>
          {started ? `Please wait ${remaining} more seconds to unlock this application.` : 'Click to start the 30-second unlock.'}
        </p>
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
          <div
            style={cardStyle}
            onClick={(event) => event.stopPropagation()}
          >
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
              style={started && !unlocked ? disabledStyle : primaryStyle}
              disabled={started && !unlocked}
              onClick={handleVisit}
              onMouseEnter={(e) => { if (!(started && !unlocked)) e.currentTarget.style.filter = 'brightness(1.06)' }}
              onMouseLeave={(e) => { if (!(started && !unlocked)) e.currentTarget.style.filter = 'none' }}
            >
              {started && !unlocked ? 'Session in progress…' : 'VISIT SPONSORED AD & UNLOCK APK'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
