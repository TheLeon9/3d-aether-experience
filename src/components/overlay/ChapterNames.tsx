//=============================================================================
// ChapterNames — Active chapter name on the left edge
//
// Displays only the current chapter's name on the left side, vertically
// rotated (reads bottom→top). Transitions smoothly between chapters
// with color matching the chapter's accent palette.
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { useEffect, useRef } from 'react'
import { getState, useStoreSelector } from '@/stores/useStore'
import { chapters } from '@/lib/chapterConfig'
import { interpolatePaletteCss } from '@/lib/colorPalettes'

//-- Component ----------------------------------------------------------------
export default function ChapterNames() {
  const isLoaded = useStoreSelector((s) => s.isLoaded)
  const ref = useRef<HTMLDivElement>(null)
  const prevChapter = useRef(-1)

  useEffect(() => {
    if (!isLoaded) return

    let rafId: number

    const root = document.documentElement

    function animate() {
      const { scrollProgress, chapter } = getState()
      const colors = interpolatePaletteCss(scrollProgress)
      const { r: ar, g: ag, b: ab } = colors.accent

      // Expose accent globally so hovers and other overlays can consume it
      root.style.setProperty('--accent', `rgb(${ar},${ag},${ab})`)
      root.style.setProperty('--accent-rgb', `${ar},${ag},${ab}`)

      if (ref.current) {
        if (chapter !== prevChapter.current) {
          prevChapter.current = chapter
          const name = chapters[chapter].name
          ref.current.replaceChildren(
            ...Array.from(name, (ch, i) => {
              const span = document.createElement('span')
              span.className = 'chapter-name-item__letter'
              span.textContent = ch === ' ' ? '\u00a0' : ch
              span.style.transitionDelay = `${i * 0.03}s`
              return span
            })
          )
        }
        ref.current.style.color = `rgb(${ar},${ag},${ab})`
      }

      rafId = requestAnimationFrame(animate)
    }

    rafId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(rafId)
  }, [isLoaded])

  if (!isLoaded) return null

  return (
    <div className="chapter-names-track" aria-hidden="true">
      <div ref={ref} className="chapter-name-item">
        {chapters[0].name}
      </div>
    </div>
  )
}
