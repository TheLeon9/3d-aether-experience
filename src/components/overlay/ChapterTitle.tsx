//=============================================================================
// ChapterTitle — Animated chapter name + subtitle reveal
//
// Displays the current chapter's roman numeral, title, and subtitle
// with unique positioning and entrance animation per chapter.
// Re-triggers every time the chapter index changes.
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { useEffect, useRef, useState, useCallback } from 'react'
import gsap from 'gsap'
import { useStoreSelector } from '@/stores/useStore'
import { chapters } from '@/lib/chapterConfig'

// Matches $phone_width in styles/variables.scss
const MOBILE_BREAKPOINT = '(max-width: 1000px)'

//-- Position config per chapter ----------------------------------------------
const positions: Record<number, React.CSSProperties> = {
  0: { top: '15%', left: '50%', transform: 'translateX(-50%)', textAlign: 'center' },
  1: { top: '38%', left: '10%', textAlign: 'left' },
  2: { top: '52%', left: '10%', textAlign: 'left' },
  3: { top: '38%', right: '10%', textAlign: 'right' },
  4: { top: '52%', right: '10%', textAlign: 'right' },
  5: { bottom: '15%', left: '50%', top: 'auto', transform: 'translateX(-50%)', textAlign: 'center' },
}

// Mobile: Ch1 descend, Ch6 remonte, chapitres du milieu recentrés horizontalement
const positionsMobile: Record<number, React.CSSProperties> = {
  0: { top: '32%', left: '50%', transform: 'translateX(-50%)', textAlign: 'center' },
  1: { top: '42%', left: '20%', textAlign: 'left' },
  2: { top: '54%', left: '20%', textAlign: 'left' },
  3: { top: '42%', right: '20%', textAlign: 'right' },
  4: { top: '54%', right: '20%', textAlign: 'right' },
  5: { bottom: '32%', left: '50%', top: 'auto', transform: 'translateX(-50%)', textAlign: 'center' },
}

//-- Animation variants -------------------------------------------------------
function getCharAnimation(chapterIdx: number) {
  switch (chapterIdx) {
    case 0: // ORIGIN — drop from above
      return { from: { opacity: 0, y: -40, rotateX: 90 }, to: { opacity: 1, y: 0, rotateX: 0 } }
    case 1: // MATTER — slide from left
      return { from: { opacity: 0, x: -40 }, to: { opacity: 1, x: 0 } }
    case 2: // TERRAIN — scale up
      return { from: { opacity: 0, scale: 0 }, to: { opacity: 1, scale: 1 } }
    case 3: // ORBIT — slide from right + rotateY
      return { from: { opacity: 0, x: 40, rotateY: 90 }, to: { opacity: 1, x: 0, rotateY: 0 } }
    case 4: // MULTIVERS — blur fade
      return { from: { opacity: 0, filter: 'blur(10px)' }, to: { opacity: 1, filter: 'blur(0px)' } }
    case 5: // VOID — rise slowly from below
      return { from: { opacity: 0, y: 40 }, to: { opacity: 1, y: 0, duration: 1.0 } }
    default:
      return { from: { opacity: 0, y: 40 }, to: { opacity: 1, y: 0 } }
  }
}

//-- Component ----------------------------------------------------------------
export default function ChapterTitle() {
  const chapter = useStoreSelector((s) => s.chapter)
  const containerRef = useRef<HTMLDivElement>(null)
  const prevChapter = useRef(-1)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)
  // Starts false so SSR and first client render agree — updated after mount.
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_BREAKPOINT)
    const update = () => setIsMobile(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  const animateIn = useCallback((chapterIdx: number) => {
    if (!containerRef.current) return
    const container = containerRef.current
    if (timelineRef.current) timelineRef.current.kill()

    const number = container.querySelector('.chapter-number')
    const chars = container.querySelectorAll('.char-reveal')
    const subtitle = container.querySelector('.subtitle')
    const tl = gsap.timeline()
    timelineRef.current = tl

    const anim = getCharAnimation(chapterIdx)

    gsap.set(number, { opacity: 0, y: -10 })
    gsap.set(chars, anim.from)
    gsap.set(subtitle, { opacity: 0, y: 20 })
    gsap.set(container, { opacity: 1 })

    tl.to(number, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' })
    tl.to(chars, { ...anim.to, duration: anim.to.duration || 0.6, stagger: 0.04, ease: 'power3.out' }, '-=0.2')
    tl.to(subtitle, { opacity: 0.6, y: 0, duration: 0.8, ease: 'power2.out' }, '-=0.3')
    tl.to(container, { opacity: 0, duration: 0.8, ease: 'power2.in' }, '+=2')
  }, [])

  useEffect(() => {
    if (chapter !== prevChapter.current) {
      prevChapter.current = chapter
      animateIn(chapter)
    }
  }, [chapter, animateIn])

  const ch = chapters[chapter]
  const nameChars = ch.name.split('')
  const posStyle = (isMobile ? positionsMobile : positions)[chapter] || {}

  return (
    <div
      ref={containerRef}
      aria-live="polite"
      aria-atomic="true"
      style={{
        position: 'fixed',
        zIndex: 10,
        pointerEvents: 'none',
        opacity: 0,
        ...posStyle,
      }}
    >
      {/* Roman numeral — small, accent color */}
      <div className="chapter-number" style={{ color: 'var(--accent, #fff)', textTransform: 'uppercase' }}>
        {ch.number}
      </div>
      {/* Chapter name — large, char-reveal animation */}
      <h2 className="chapter-name" aria-label={`Chapter ${ch.number}: ${ch.name}`} style={{ textTransform: 'uppercase' }}>
        {nameChars.map((char, i) => (
          <span key={i} className="char-reveal" aria-hidden="true" style={{ display: 'inline-block' }}>
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))}
      </h2>
      {/* Subtitle — medium */}
      <p className="subtitle">
        {ch.subtitle}
      </p>
    </div>
  )
}
