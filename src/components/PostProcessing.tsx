//=============================================================================
// PostProcessing — Full-screen visual effects
//
// Stacks multiple post-processing passes via react-three-postprocessing:
//   • Bloom         — cinematic glow on bright surfaces
//   • Chromatic Ab. — RGB split reacting to mouse velocity
//   • Vignette      — darkened screen edges
//   • Noise         — subtle film-grain overlay
//
// When the performance tier drops to "low" only a lightweight Bloom
// pass is rendered — the rest is skipped to maintain frame-rate.
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  EffectComposer,
  Bloom,
  ChromaticAberration,
  Vignette,
  Noise,
} from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { getState } from '@/stores/useStore'

//-- Component ----------------------------------------------------------------
export default function PostProcessing() {
  const chromaticRef = useRef<any>(null)
  const animated = useRef(0)

  //-- Animate chromatic offset based on mouse speed --------------------------
  //   The ChromaticAberrationEffect initialises its own Vector2 offset
  //   internally; we mutate it in place each frame. We do NOT pass `offset`
  //   as a JSX prop — @react-three/postprocessing does JSON.stringify() on
  //   the rest props for its internal useMemo cache key, and a Vector2
  //   (which the library wraps in a Uniform referencing the Effect → Composer)
  //   creates a circular structure that explodes the serializer.
  useFrame(() => {
    const { mouseVelocity, performanceTier } = getState()
    if (performanceTier === 'low') return

    const target = mouseVelocity * 0.003
    animated.current += (target - animated.current) * 0.1

    const offset = chromaticRef.current?.offset
    if (offset) {
      offset.x = animated.current
      offset.y = animated.current
    }
  })

  //-- Low-quality fallback ---------------------------------------------------
  const { performanceTier } = getState()

  if (performanceTier === 'low') {
    return (
      <EffectComposer>
        <Bloom intensity={0.5} luminanceThreshold={0.6} luminanceSmoothing={0.9} mipmapBlur />
      </EffectComposer>
    )
  }

  //-- Full-quality render ----------------------------------------------------
  return (
    <EffectComposer>
      <Bloom intensity={1.2} luminanceThreshold={0.4} luminanceSmoothing={0.9} mipmapBlur />
      <ChromaticAberration
        ref={chromaticRef}
        blendFunction={BlendFunction.NORMAL}
        radialModulation={false}
        modulationOffset={0}
      />
      <Vignette darkness={0.5} offset={0.3} />
      <Noise blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.15} />
    </EffectComposer>
  )
}
