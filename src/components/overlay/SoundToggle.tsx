//=============================================================================
// SoundToggle — Ambient audio on/off button (bottom-left)
//
// Drives the global mute state and starts/stops the looped ambient track.
// The first click also doubles as the user gesture that unlocks autoplay.
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { setState, useStoreSelector } from '@/stores/useStore'
import { setAudioMuted } from '@/lib/audio'

//-- Component ----------------------------------------------------------------
export default function SoundToggle() {
  const isLoaded = useStoreSelector((s) => s.isLoaded)
  const muted = useStoreSelector((s) => s.muted)

  if (!isLoaded) return null

  function toggle() {
    const next = !muted
    setState({ muted: next })
    setAudioMuted(next)
  }

  return (
    <button
      className={`sound-toggle${muted ? ' sound-toggle--muted' : ''}`}
      onClick={toggle}
      aria-label={muted ? 'Unmute sound' : 'Mute sound'}
      aria-pressed={!muted}
      style={{
        position: 'fixed',
        bottom: '40px',
        left: '40px',
        zIndex: 10,
        background: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'none',
        padding: 0,
      }}
    >
      <span className="sound-bars" aria-hidden="true">
        <span className="sound-bar" />
        <span className="sound-bar" />
        <span className="sound-bar" />
        <span className="sound-bar" />
      </span>
    </button>
  )
}
