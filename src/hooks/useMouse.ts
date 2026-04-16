//=============================================================================
// useMouse — Pointer-tracking hook
//
// Captures the mouse position and normalises it to a −1 → +1 range
// (matching WebGL clip-space conventions). Also computes an instantaneous
// velocity scalar used for:
//   • Chromatic aberration intensity (PostProcessing)
//   • Custom cursor ring scale (CustomCursor)
//
// Velocity decays to 0 after 100 ms of inactivity so visual effects
// settle smoothly when the user stops moving the pointer.
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { useEffect, useRef } from 'react'
import { setState } from '@/stores/useStore'

//-- Hook ---------------------------------------------------------------------
export function useMouse() {
  const prevX = useRef(0)
  const prevY = useRef(0)

  useEffect(() => {
    let velocityDecay: number

    function onMove(e: MouseEvent) {
      const x = (e.clientX / window.innerWidth) * 2 - 1
      const y = -(e.clientY / window.innerHeight) * 2 + 1
      const dx = x - prevX.current
      const dy = y - prevY.current
      const velocity = Math.sqrt(dx * dx + dy * dy)

      prevX.current = x
      prevY.current = y

      setState({
        mouseX: x,
        mouseY: y,
        mouseVelocity: Math.min(velocity * 10, 1),
      })

      // Reset velocity after brief inactivity
      clearTimeout(velocityDecay)
      velocityDecay = window.setTimeout(() => setState({ mouseVelocity: 0 }), 100)
    }

    window.addEventListener('mousemove', onMove)
    return () => {
      window.removeEventListener('mousemove', onMove)
      clearTimeout(velocityDecay)
    }
  }, [])
}
