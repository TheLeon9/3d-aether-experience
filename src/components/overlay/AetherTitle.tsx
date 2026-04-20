//=============================================================================
// AetherTitle — Persistent "AETHER" brand mark at top center
//
// Fades in once loading completes. Click scrolls back to the top.
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useStoreSelector } from '@/stores/useStore'
import { getLenis } from '@/hooks/useSmoothScroll'

//-- Component ----------------------------------------------------------------
export default function AetherTitle() {
  const isLoaded = useStoreSelector((s) => s.isLoaded)
  const ref = useRef<HTMLDivElement>(null)
  const shown = useRef(false)

  useEffect(() => {
    if (isLoaded && !shown.current && ref.current) {
      shown.current = true
      gsap.fromTo(ref.current, { opacity: 0 }, { opacity: 1, duration: 1.5, delay: 1.5, ease: 'power2.out' })
    }
  }, [isLoaded])

  function scrollToTop() {
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(0, { duration: 2 })
  }

  return (
    <div
      ref={ref}
      role="button"
      tabIndex={0}
      aria-label="Back to top"
      onClick={scrollToTop}
      onKeyDown={(e) => { if (e.key === 'Enter') scrollToTop() }}
      className="aether-title"
      style={{
        position: 'fixed',
        top: '40px',
        left: '50%',
        transform: 'translateX(-50%)',
        textTransform: 'uppercase',
        opacity: 0,
        zIndex: 10,
        cursor: 'none',
      }}
    >
      {'AETHER'.split('').map((ch, i) => (
        <span key={i} className="aether-title__letter">{ch}</span>
      ))}
    </div>
  )
}
