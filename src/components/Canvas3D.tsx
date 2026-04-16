//=============================================================================
// Canvas3D — React Three Fiber canvas wrapper
//
// Creates the WebGL context with optimised defaults:
//   • ACESFilmic tone mapping (toneMapping: 3) for cinematic contrast
//   • DPR clamped to [1, 2] to balance sharpness and performance
//   • high-performance GPU preference
//   • Suspense boundary so shaders / textures can load async
//
// Contains the Scene (chapters + lights + camera) and PostProcessing.
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import Scene from '@/components/Scene'
import PostProcessing from '@/components/PostProcessing'

//-- Component ----------------------------------------------------------------
export default function Canvas3D() {
  return (
    <Canvas
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        cursor: 'none',
      }}
      camera={{ fov: 60, near: 0.1, far: 200, position: [0, 2, 15] }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        toneMapping: 3,
        toneMappingExposure: 1.2,
      }}
      dpr={[1, 2]}
    >
      <Suspense fallback={null}>
        <Scene />
        <PostProcessing />
      </Suspense>
    </Canvas>
  )
}
