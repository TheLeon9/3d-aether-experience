//=============================================================================
// EasterEgg — Click-triggered cosmic particle burst
//
// On click, spawns 12 small particles at the cursor position that fly
// outward in random directions and fade out. A new burst is only allowed
// once the previous burst's particles have fully animated out — no fixed
// delay, just no overlap.
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { playSlash } from '@/lib/audio'

//-- Constants ----------------------------------------------------------------
const PARTICLE_COUNT = 12
const COLORS = ['#ffffff', '#06b6d4', '#a855f7', '#6366f1', '#f59e0b']

//-- Component ----------------------------------------------------------------
export default function EasterEgg() {
  const containerRef = useRef<HTMLDivElement>(null)
  const activeParticles = useRef(0)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (activeParticles.current > 0) return

      const container = containerRef.current
      if (!container) return

      activeParticles.current = PARTICLE_COUNT
      playSlash()

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const particle = document.createElement('div')
        particle.className = 'easter-egg-particle'
        particle.style.left = `${e.clientX}px`
        particle.style.top = `${e.clientY}px`
        particle.style.background = COLORS[Math.floor(Math.random() * COLORS.length)]
        container.appendChild(particle)

        const angle = (i / PARTICLE_COUNT) * Math.PI * 2 + (Math.random() - 0.5) * 0.8
        const distance = 40 + Math.random() * 60
        const size = 3 + Math.random() * 4

        particle.style.width = `${size}px`
        particle.style.height = `${size}px`

        gsap.to(particle, {
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance,
          opacity: 0,
          scale: 0,
          duration: 0.6 + Math.random() * 0.3,
          ease: 'power2.out',
          onComplete: () => {
            particle.remove()
            activeParticles.current -= 1
          },
        })
      }
    }

    window.addEventListener('click', handleClick)
    return () => window.removeEventListener('click', handleClick)
  }, [])

  return (
    <div
      ref={containerRef}
      className="easter-egg-container"
      aria-hidden="true"
    />
  )
}
