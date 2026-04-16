//=============================================================================
// Scene — Root of the 3D scene graph
//
// Assembles every visual layer of the experience:
//   • Exponential fog that colour-shifts with the current palette
//   • Ambient + directional lights
//   • CameraRig (spline-based camera movement)
//   • Six chapter components (Origin → Matter → Terrain → Orbit → Multivers → Void End)
//
// The useFrame loop also ticks the performance monitor so quality
// auto-degrades on slower hardware.
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useRef, lazy, Suspense } from 'react'
import { getState } from '@/stores/useStore'
import { interpolatePalette } from '@/lib/colorPalettes'
import { tickPerformance } from '@/lib/performanceMonitor'
import CameraRig from '@/components/CameraRig'

const Chapter1Void = lazy(() => import('@/components/chapters/Chapter1Void'))
const Chapter2Form = lazy(() => import('@/components/chapters/Chapter2Form'))
const Chapter3Terrain = lazy(() => import('@/components/chapters/Chapter3Terrain'))
const Chapter4Orbit = lazy(() => import('@/components/chapters/Chapter4Orbit'))
const Chapter5Multivers = lazy(() => import('@/components/chapters/Chapter5Multivers'))
const Chapter6VoidEnd = lazy(() => import('@/components/chapters/Chapter6VoidEnd'))

//-- Component ----------------------------------------------------------------
export default function Scene() {
  const fogRef = useRef<THREE.FogExp2>(null!)
  const ambientRef = useRef<THREE.AmbientLight>(null!)

  useFrame(() => {
    tickPerformance()
    const { scrollProgress } = getState()
    const palette = interpolatePalette(scrollProgress)

    // Sync fog & ambient light colours to the interpolated palette
    if (fogRef.current) fogRef.current.color.copy(palette.fog)
    if (ambientRef.current) ambientRef.current.color.copy(palette.primary)
  })

  //-- Render -----------------------------------------------------------------
  return (
    <>
      <fogExp2 ref={fogRef} attach="fog" args={['#0a0a1a', 0.015]} />
      <ambientLight ref={ambientRef} intensity={0.3} />
      <directionalLight position={[10, 10, 5]} intensity={0.5} />
      <CameraRig />
      <Suspense fallback={null}>
        <Chapter1Void />
        <Chapter2Form />
        <Chapter3Terrain />
        <Chapter4Orbit />
        <Chapter5Multivers />
        <Chapter6VoidEnd />
      </Suspense>
    </>
  )
}
