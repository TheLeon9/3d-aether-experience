//=============================================================================
// Home — Main entry point of the AETHER experience
//
// Orchestrates the three layers of the application:
//   • Canvas3D — the WebGL scene (loaded dynamically, no SSR)
//   • Overlay  — 2D UI (loading screen, chapter titles, cursor)
//   • Scroll wrapper — invisible 500 vh container that drives Lenis
//
// Hooks initialised here (useSmoothScroll, useMouse) feed the global
// store so every downstream component reacts to scroll / pointer input.
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import dynamic from 'next/dynamic'
import Overlay from '@/components/overlay/Overlay'
import { useSmoothScroll } from '@/hooks/useSmoothScroll'
import { useMouse } from '@/hooks/useMouse'

//-- Dynamic import (SSR disabled for Three.js) -------------------------------
const Canvas3D = dynamic(() => import('@/components/Canvas3D'), { ssr: false })

//-- Component ----------------------------------------------------------------
export default function Home() {
  useSmoothScroll()
  useMouse()

  return (
    <main>
      <Canvas3D />
      <Overlay />

      {/* Invisible scroll container — Lenis reads its scroll position */}
      <div
        id="scroll-wrapper"
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          overflowY: 'auto',
          zIndex: 1,
          cursor: 'none',
        }}
      >
        <div className="scroll-container" />
      </div>
    </main>
  )
}
