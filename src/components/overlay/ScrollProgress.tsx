//=============================================================================
// ScrollProgress — Vertical scroll bar with chapter dots
//
// A thin vertical line at right: 40px with 6 dots representing each
// chapter. The line illuminates progressively as the user scrolls,
// and dots light up when their chapter is reached.
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { useEffect, useRef, useCallback } from 'react'
import { getState, useStoreSelector } from '@/stores/useStore'
import { chapters, chapterMidpoints, CHAPTER_COUNT } from '@/lib/chapterConfig'
import { interpolatePaletteCss } from '@/lib/colorPalettes'
import { getLenis } from '@/hooks/useSmoothScroll'

//-- Component ----------------------------------------------------------------
export default function ScrollProgress() {
  const isLoaded = useStoreSelector((s) => s.isLoaded)
  const fillRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const dotRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    if (!isLoaded) return

    let rafId: number

    function animate() {
      const { scrollProgress, chapter } = getState()
      const pct = scrollProgress * 100
      const colors = interpolatePaletteCss(scrollProgress)
      const { r: pr, g: pg, b: pb } = colors.primary
      const { r: sr, g: sg, b: sb } = colors.secondary
      const { r: ar, g: ag, b: ab } = colors.accent

      if (fillRef.current) {
        fillRef.current.style.height = `${pct}%`
        fillRef.current.style.background = `linear-gradient(to bottom, rgb(${pr},${pg},${pb}), rgb(${sr},${sg},${sb}), rgb(${ar},${ag},${ab}))`
      }
      if (glowRef.current) {
        glowRef.current.style.top = `${pct}%`
        glowRef.current.style.opacity = scrollProgress > 0.005 && scrollProgress < 0.995 ? '1' : '0'
        glowRef.current.style.background = `rgb(${ar},${ag},${ab})`
        glowRef.current.style.boxShadow = `0 0 10px 3px rgba(${ar},${ag},${ab},0.5)`
      }

      // Update dot states
      dotRefs.current.forEach((dot, i) => {
        if (!dot) return
        const isReached = scrollProgress >= chapters[i].scrollStart
        const isCurrent = chapter === i

        dot.classList.toggle('dot--active', isReached)
        dot.classList.toggle('dot--current', isCurrent)

        if (isCurrent) {
          dot.style.background = `rgb(${ar},${ag},${ab})`
          dot.style.borderColor = `rgba(${ar},${ag},${ab},0.6)`
          dot.style.boxShadow = `0 0 10px 3px rgba(${ar},${ag},${ab},0.4)`
        } else if (isReached) {
          dot.style.background = `rgba(${ar},${ag},${ab},0.6)`
          dot.style.borderColor = `rgba(${ar},${ag},${ab},0.4)`
          dot.style.boxShadow = `0 0 6px 2px rgba(${ar},${ag},${ab},0.2)`
        } else {
          dot.style.background = ''
          dot.style.borderColor = ''
          dot.style.boxShadow = ''
        }
      })

      rafId = requestAnimationFrame(animate)
    }

    rafId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(rafId)
  }, [isLoaded])

  const scrollToChapter = useCallback((chapterIndex: number) => {
    const lenis = getLenis()
    const wrapper = document.getElementById('scroll-wrapper')
    if (!lenis || !wrapper) return

    const scrollHeight = wrapper.scrollHeight - wrapper.clientHeight
    const targetProgress = chapters[chapterIndex].scrollStart
    const targetPixels = targetProgress * scrollHeight

    lenis.scrollTo(targetPixels, { duration: 1.5 })
  }, [])

  if (!isLoaded) return null

  return (
    <div className="scroll-progress-track" aria-hidden="true">
      <div ref={fillRef} className="scroll-progress-fill" />
      <div ref={glowRef} className="scroll-progress-glow" />
      {chapterMidpoints.map((mid, i) => (
        <div
          key={i}
          ref={(el) => { dotRefs.current[i] = el }}
          className="scroll-progress-dot"
          role="button"
          aria-label={`Go to chapter ${chapters[i].number}: ${chapters[i].name}`}
          style={{ top: `${mid * 100}%` }}
          title={chapters[i].name}
          onClick={() => scrollToChapter(i)}
        >
          <span className="dot-number">{chapters[i].number}</span>
        </div>
      ))}
    </div>
  )
}
