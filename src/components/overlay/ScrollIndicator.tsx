//=============================================================================
// ScrollIndicator — "Scroll to explore" hint at top center
//
// Always visible after loading. Positioned at the top center of the
// viewport with a pulsing vertical line animation.
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useStoreSelector } from '@/stores/useStore'

//-- Component ----------------------------------------------------------------
export default function ScrollIndicator() {
  const isLoaded = useStoreSelector((s) => s.isLoaded)
  const ref = useRef<HTMLDivElement>(null)
  const shown = useRef(false)

  useEffect(() => {
    if (isLoaded && !shown.current && ref.current) {
      shown.current = true
      gsap.fromTo(ref.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1, delay: 1.5, ease: 'power2.out' })
    }
  }, [isLoaded])

  return (
    <div
      aria-hidden="true"
      className="scroll-indicator"
    >
      <div ref={ref} className="scroll-indicator-inner">
        <div className="scroll-indicator-label" style={{ textTransform: 'uppercase' }}>
          {'Scroll to explore'.split('').map((ch, i) => (
            <span
              key={i}
              className="scroll-indicator-label__letter"
              style={{ transitionDelay: `${i * 0.03}s` }}
            >
              {ch === ' ' ? '\u00a0' : ch}
            </span>
          ))}
        </div>
        <div className="scroll-indicator-line" />
      </div>
    </div>
  )
}
