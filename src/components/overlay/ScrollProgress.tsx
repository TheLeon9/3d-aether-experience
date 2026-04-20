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

//-- Helpers ------------------------------------------------------------------
// Sample the fill's 3-stop gradient (primary@0 → secondary@0.5 → accent@1) at a
// given vertical position, so passed dots match the trait's colour at their Y.
function sampleGradient(
  p: { r: number; g: number; b: number },
  s: { r: number; g: number; b: number },
  a: { r: number; g: number; b: number },
  t: number,
) {
  const t2 = t <= 0.5 ? t * 2 : (t - 0.5) * 2
  const from = t <= 0.5 ? p : s
  const to = t <= 0.5 ? s : a
  return {
    r: Math.round(from.r + (to.r - from.r) * t2),
    g: Math.round(from.g + (to.g - from.g) * t2),
    b: Math.round(from.b + (to.b - from.b) * t2),
  }
}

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

        const numEl = dot.querySelector<HTMLElement>('.dot-number')

        if (isCurrent) {
          dot.style.setProperty('background', `rgb(${ar},${ag},${ab})`, 'important')
          dot.style.setProperty('border-color', `rgba(${ar},${ag},${ab},0.6)`, 'important')
          dot.style.setProperty('box-shadow', `0 0 10px 3px rgba(${ar},${ag},${ab},0.4)`, 'important')
          if (numEl) {
            numEl.style.color = `rgb(${ar},${ag},${ab})`
            numEl.style.opacity = '1'
          }
        } else if (isReached) {
          const { r: dr, g: dg, b: db } = sampleGradient(colors.primary, colors.secondary, colors.accent, chapterMidpoints[i])
          dot.style.setProperty('background', `rgb(${dr},${dg},${db})`, 'important')
          dot.style.setProperty('border-color', `rgba(${dr},${dg},${db},0.7)`, 'important')
          dot.style.setProperty('box-shadow', `0 0 8px 2px rgba(${dr},${dg},${db},0.45)`, 'important')
          if (numEl) {
            numEl.style.color = `rgb(${dr},${dg},${db})`
            numEl.style.opacity = '1'
          }
        } else {
          dot.style.removeProperty('background')
          dot.style.removeProperty('border-color')
          dot.style.removeProperty('box-shadow')
          if (numEl) {
            numEl.style.color = ''
            numEl.style.opacity = ''
          }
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
