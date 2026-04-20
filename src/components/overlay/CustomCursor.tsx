//=============================================================================
// CustomCursor — Smooth ring + dot cursor with halo, trail, and pulse
//
// Two elements follow the mouse with different lerp speeds:
//   • Ring (SVG circle) — slow follow (0.15), gentle pulse + halo glow
//   • Dot  (dotRef)     — faster follow (0.4), stays close to the pointer
//   • Trail             — 8 ghost dots fading behind the ring
//
// Both use mix-blend-mode: difference so they remain visible over any
// background colour. Hidden on touch devices via early return.
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { useEffect, useRef } from 'react'
import { getState } from '@/stores/useStore'
import { lerp } from '@/lib/mathUtils'
import { interpolatePaletteCss } from '@/lib/colorPalettes'

//-- Constants ----------------------------------------------------------------
const TRAIL_LENGTH = 8
const TRAIL_INTERVAL = 3 // sample every N frames

const INTERACTIVE_SELECTOR = 'button, a, [role="button"], .chapter-name-item, .scroll-indicator-label'

//-- Component ----------------------------------------------------------------
export default function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null)
  const haloRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const trailRefs = useRef<(HTMLDivElement | null)[]>([])
  const pos = useRef({ x: 0, y: 0 })
  const dotPos = useRef({ x: 0, y: 0 })
  const trail = useRef<{ x: number; y: number }[]>(
    Array.from({ length: TRAIL_LENGTH }, () => ({ x: 0, y: 0 }))
  )
  const frameCount = useRef(0)
  const hoverTarget = useRef(0)
  const hoverProgress = useRef(0)

  useEffect(() => {
    if (getState().isMobile) return

    function handleMouseOver(e: MouseEvent) {
      const target = e.target as HTMLElement | null
      hoverTarget.current = target?.closest(INTERACTIVE_SELECTOR) ? 1 : 0
    }
    window.addEventListener('mouseover', handleMouseOver)

    let rafId: number

    function animate() {
      const { mouseX, mouseY, scrollProgress } = getState()
      const targetX = (mouseX + 1) * 0.5 * window.innerWidth
      const targetY = (-mouseY + 1) * 0.5 * window.innerHeight
      const colors = interpolatePaletteCss(scrollProgress)
      const { r: ar, g: ag, b: ab } = colors.accent

      pos.current.x = lerp(pos.current.x, targetX, 0.15)
      pos.current.y = lerp(pos.current.y, targetY, 0.15)
      dotPos.current.x = lerp(dotPos.current.x, targetX, 0.4)
      dotPos.current.y = lerp(dotPos.current.y, targetY, 0.4)

      // Lerped hover growth — on hover: ring+halo fade out, dot + trail shrink,
      // giving a precise "locked-on" pointer rather than a larger target.
      const time = performance.now() * 0.001
      hoverProgress.current = lerp(hoverProgress.current, hoverTarget.current, 0.12)
      const h = hoverProgress.current
      const pulse = 1 + Math.sin(time * 2.5) * 0.13 * (1 - h * 0.85)
      const shrink = 1 - h * 0.6
      const fade = 1 - h

      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px) translate(-50%, -50%) scale(${pulse})`
        ringRef.current.style.opacity = `${fade}`
      }
      if (haloRef.current) {
        haloRef.current.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px) translate(-50%, -50%) scale(${pulse})`
        haloRef.current.style.opacity = `${fade}`
        haloRef.current.style.background = `radial-gradient(circle, rgba(${ar},${ag},${ab},0.15) 0%, transparent 70%)`
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${dotPos.current.x}px, ${dotPos.current.y}px) translate(-50%, -50%) scale(${shrink})`
      }

      // Trail — sample position every N frames
      frameCount.current++
      if (frameCount.current % TRAIL_INTERVAL === 0) {
        trail.current.pop()
        trail.current.unshift({ x: pos.current.x, y: pos.current.y })
      }

      // Update trail elements
      trailRefs.current.forEach((el, i) => {
        if (!el) return
        const t = trail.current[i]
        const opacity = (1 - (i + 1) / TRAIL_LENGTH) * 0.45
        const scale = (1 - (i + 1) / TRAIL_LENGTH * 0.5) * shrink
        el.style.transform = `translate(${t.x}px, ${t.y}px) translate(-50%, -50%) scale(${scale})`
        el.style.opacity = `${opacity}`
        el.style.background = `rgba(${ar},${ag},${ab},0.6)`
      })

      rafId = requestAnimationFrame(animate)
    }

    rafId = requestAnimationFrame(animate)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('mouseover', handleMouseOver)
    }
  }, [])

  return (
    <div aria-hidden="true">
      {/* Trail dots */}
      {Array.from({ length: TRAIL_LENGTH }, (_, i) => (
        <div
          key={i}
          ref={(el) => { trailRefs.current[i] = el }}
          className="cursor-trail-dot"
        />
      ))}
      {/* Halo */}
      <div ref={haloRef} className="custom-cursor-halo" />
      {/* Ring */}
      <div ref={ringRef} className="custom-cursor" />
      {/* Dot */}
      <div ref={dotRef} className="custom-cursor-dot" />
    </div>
  )
}
