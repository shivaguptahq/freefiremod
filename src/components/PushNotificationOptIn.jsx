import { useState } from 'react'
import { shouldShowPushPopup, recordPushChoice } from './adManager.js'

export default function PushNotificationOptIn() {
  const [visible, setVisible] = useState(() => shouldShowPushPopup())

  if (!visible) return null

  function answer(choice) {
    recordPushChoice(choice)
    setVisible(false)
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0,0,0,0.5)',
        padding: '16px',
      }}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: '12px',
          padding: '24px',
          maxWidth: '360px',
          width: '100%',
          textAlign: 'center',
          boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
        }}
      >
        <p style={{ margin: '0 0 20px', fontSize: '16px', lineHeight: 1.5, color: '#111' }}>
          Get notifications about new apps and offers. This may include ads. Downloading works either way.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button
            onClick={() => answer('allow')}
            style={{
              flex: 1,
              padding: '10px 16px',
              border: 'none',
              borderRadius: '8px',
              background: '#2563eb',
              color: '#fff',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Allow notifications
          </button>
          <button
            onClick={() => answer('deny')}
            style={{
              flex: 1,
              padding: '10px 16px',
              border: '1px solid #ccc',
              borderRadius: '8px',
              background: '#fff',
              color: '#111',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  )
}