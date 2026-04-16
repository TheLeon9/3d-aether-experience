//=============================================================================
// useSmoothScroll — Lenis-based smooth-scroll hook
//
// Wraps the invisible #scroll-wrapper div with a Lenis instance and
// converts raw scroll pixels into a normalised 0 → 1 progress value.
//
// On every scroll tick the hook computes:
//   • scrollProgress  — global progress (0 = top, 1 = bottom)
//   • chapter         — current chapter index (0‑3)
//   • chapterProgress — local progress within that chapter (0 → 1)
//
// These values are pushed to the global store so every 3D / UI
// component can react without coupling to scroll events directly.
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import { setState } from '@/stores/useStore'
import { chapters, CHAPTER_COUNT } from '@/lib/chapterConfig'

//-- Module-level Lenis reference (for programmatic scroll from anywhere) -----
let _lenis: Lenis | null = null
export function getLenis() { return _lenis }

//-- Hook ---------------------------------------------------------------------
export function useSmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    const wrapper = document.getElementById('scroll-wrapper')
    if (!wrapper) return

    const lenis = new Lenis({
      wrapper,
      lerp: 0.08,
      smoothWheel: true,
    })
    lenisRef.current = lenis
    _lenis = lenis

    //-- Scroll handler — normalise position into progress --------------------
    lenis.on('scroll', (e: Lenis) => {
      const scrollHeight = wrapper.scrollHeight - wrapper.clientHeight
      const progress = scrollHeight > 0 ? e.scroll / scrollHeight : 0
      const clamped = Math.max(0, Math.min(1, progress))

      // Detect chapter based on scrollStart thresholds (aligned with dot activation)
      let chapter = 0
      for (let i = CHAPTER_COUNT - 1; i >= 0; i--) {
        if (clamped >= chapters[i].scrollStart) { chapter = i; break }
      }
      const range = chapters[chapter].scrollEnd - chapters[chapter].scrollStart
      const chapterProgress = range > 0
        ? Math.min(1, (clamped - chapters[chapter].scrollStart) / range)
        : 0

      setState({ scrollProgress: clamped, chapter, chapterProgress })
    })

    //-- RAF loop — keeps Lenis ticking each frame ----------------------------
    function raf(time: number) {
      lenis.raf(time)
      requestAnimationFrame(raf)
    }
    requestAnimationFrame(raf)

    return () => { lenis.destroy(); _lenis = null }
  }, [])

  return lenisRef
}
