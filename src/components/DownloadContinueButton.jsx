import { useEffect, useState } from 'react'
import { DownloadIcon, CloseIcon } from './Icons.jsx'
import { openDirectLink } from './adManager.js'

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
    // localStorage unavailable: unlock state not persisted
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
  // Reliable timestamp comparison (not setTimeout-only) across refreshes/returns.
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
  const [started, setStarted] = useState(() => readClickedAt(slug) != null)
  const [remaining, setRemaining] = useState(UNLOCK_SECONDS)

  // Unlock state is derived from persisted timestamps on every render so it
  // survives refreshes and returns without relying exclusively on timers.
  const unlocked = isUnlocked(slug)

  // Refresh the displayed countdown while locked. The unlock decision itself
  // uses timestamp comparison above, so this only drives the readout.
  useEffect(() => {
    if (unlocked || !started) return undefined
    const timer = setInterval(() => setRemaining(remainingSeconds(slug)), 1000)
    return () => clearInterval(timer)
  }, [slug, started, unlocked])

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
    opacity: modalOpen ? 1 : 0,
    visibility: modalOpen ? 'auto' : 'hidden',
    pointerEvents: modalOpen ? 'auto' : 'none',
    transition: 'opacity 220ms ease, visibility 220ms ease',
  }
  const cardStyle = {
    background: '#0b1933',
    border: `1px solid ${'rgba(148, 163, 184, 0.14)'}`,
    borderRadius: 16,
    padding: '1.1rem 1.15rem',
    width: 'min(100%, 360px)',
    boxSizing: 'border-box',
    boxShadow: '0 20px 40px rgba(2, 6, 23, 0.5)',
    transform: 'scale(1)',
    opacity: modalOpen ? 1 : 0,
    visibility: modalOpen ? 'auto' : 'hidden',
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

  function handleVisit() {
    // Prevent duplicate advertisement redirects for an in-progress session.
    if (started && !unlocked) {
      closeModal()
      return
    }
    const now = Date.now()
    writeClickedAt(slug, now)
    setStarted(true)
    openDirectLink()
    closeModal()
  }

  function handleDownloadClick() {
    if (unlocked) {
      // Unlocked: go to the existing real download section (no ad, no popup).
      scrollToRealDownload()
      return
    }
    // Locked: open the unlock modal (no ad triggered yet).
    if (!started) {
      setModalOpen(true)
    }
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
          {started ? `Please wait ${remaining} more seconds to unlock your APK.` : 'Click to start the 30-second unlock.'}
        </p>
      )}
      <div
        style={overlayStyle}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeModal()
        }}
        aria-hidden={!modalOpen}
        role="dialog"
        aria-modal="true"
      >
        <div
          style={cardStyle}
          onClick={(event) => event.stopPropagation()}
        >
          <div style={headerStyle}>
            <h2 style={modalTitleStyle}>Unlock Your APK</h2>
            <button
              type="button"
              style={closeStyle}
              onClick={closeModal}
              aria-label="Close unlock popup"
            >
              <CloseIcon size={20} />
            </button>
          </div>
          <p style={descStyle}>Visit our partner website and stay there for 30 seconds to unlock your APK download.</p>
          <p style={instructionStyle}>Click the button below, visit the website, and wait for 30 seconds. Once completed, return here to unlock your download.</p>
          <button
            type="button"
            style={started && !unlocked ? disabledStyle : primaryStyle}
            disabled={started && !unlocked}
            onClick={handleVisit}
            onMouseEnter={(e) => { if (!(started && !unlocked)) e.currentTarget.style.filter = 'brightness(1.06)' }}
            onMouseLeave={(e) => { if (!(started && !unlocked)) e.currentTarget.style.filter = 'none' }}
          >
            {started && !unlocked ? 'Session in progress…' : 'VISIT SITE & UNLOCK APK'}
          </button>
        </div>
      </div>
    </div>
  )
}
