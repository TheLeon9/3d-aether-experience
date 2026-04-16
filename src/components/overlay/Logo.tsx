//=============================================================================
// Logo — Abstract geometric mark in the top-left corner
//
// Hover: outer ring rotates clockwise, inner diamond counter-clockwise.
// Click: smooth scroll back to the top (beginning of the experience).
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useStoreSelector } from '@/stores/useStore'
import { getLenis } from '@/hooks/useSmoothScroll'

//-- Component ----------------------------------------------------------------
export default function Logo() {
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
      aria-label="Back to top"
      role="button"
      tabIndex={0}
      onClick={scrollToTop}
      onKeyDown={(e) => { if (e.key === 'Enter') scrollToTop() }}
      className="logo-button"
      style={{
        position: 'fixed',
        top: '32px',
        left: '40px',
        opacity: 0,
        zIndex: 10,
        cursor: 'none',
      }}
    >
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Outer ring — orbit path */}
        <g className="logo-ring">
          <circle cx="18" cy="18" r="16" stroke="rgba(255,255,255,0.3)" strokeWidth="0.5" />
          {/* Cross lines — axes */}
          <line x1="18" y1="2" x2="18" y2="8" stroke="rgba(255,255,255,0.2)" strokeWidth="0.5" />
          <line x1="18" y1="28" x2="18" y2="34" stroke="rgba(255,255,255,0.2)" strokeWidth="0.5" />
          <line x1="2" y1="18" x2="8" y2="18" stroke="rgba(255,255,255,0.2)" strokeWidth="0.5" />
          <line x1="28" y1="18" x2="34" y2="18" stroke="rgba(255,255,255,0.2)" strokeWidth="0.5" />
        </g>
        {/* Inner diamond — core shape */}
        <g className="logo-diamond">
          <path
            d="M18 4 L28 18 L18 32 L8 18 Z"
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="0.7"
            fill="none"
          />
        </g>
        {/* Center dot — singularity */}
        <circle cx="18" cy="18" r="2" fill="rgba(255,255,255,0.6)" />
      </svg>
    </div>
  )
}
