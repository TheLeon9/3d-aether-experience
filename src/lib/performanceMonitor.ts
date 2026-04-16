//=============================================================================
// performanceMonitor — Adaptive quality tier system
//
// Called once per frame from the Scene component's useFrame loop.
// Measures FPS over one-second windows and degrades the quality tier
// when the frame-rate stays below 25 fps for three consecutive seconds.
//
// Tier progression:  high → medium → low
//
// Lower tiers disable expensive post-processing effects (chromatic
// aberration, vignette, noise) to keep the experience smooth on
// less powerful hardware.
//=============================================================================

//-- Imports ------------------------------------------------------------------
import { setState, getState } from '@/stores/useStore'

//-- Internal counters --------------------------------------------------------
let frames = 0
let lastTime = performance.now()
let lowFrameCount = 0

//-- Public API ---------------------------------------------------------------

/**
 * tickPerformance
 * Must be called once per animation frame. Accumulates frame counts,
 * checks FPS every second, and adjusts the performance tier accordingly.
 */
export function tickPerformance() {
  frames++
  const now = performance.now()
  const elapsed = now - lastTime

  if (elapsed >= 1000) {
    const fps = (frames * 1000) / elapsed
    frames = 0
    lastTime = now
    const currentTier = getState().performanceTier

    if (fps < 25) {
      lowFrameCount++
      if (lowFrameCount >= 3) {
        if (currentTier === 'high') setState({ performanceTier: 'medium' })
        else if (currentTier === 'medium') setState({ performanceTier: 'low' })
        lowFrameCount = 0
      }
    } else {
      lowFrameCount = Math.max(0, lowFrameCount - 1)
    }
  }
}
