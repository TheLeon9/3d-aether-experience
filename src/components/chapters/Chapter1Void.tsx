//=============================================================================
// Chapter1Void — "Into the digital nebula"
//
// First chapter of the AETHER journey (scroll 0.00 → 0.35).
// Renders 50 000 particles (12 500 on mobile) in a spherical cloud
// with custom GLSL shaders that handle:
//   • Slow rotation around the Y axis
//   • Breathing / pulsing scale animation
//   • Mouse-driven repulsion field
//   • Contraction effect as the user scrolls deeper
//
// Colours shift from indigo at the core to cyan at the edges.
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getState } from '@/stores/useStore'
import { smoothstep } from '@/lib/mathUtils'
import particleVertex from '@/shaders/particles/vertex.glsl'
import particleFragment from '@/shaders/particles/fragment.glsl'

//-- Constants ----------------------------------------------------------------
const PARTICLE_COUNT = 50000

//-- Component ----------------------------------------------------------------
export default function Chapter1Void() {
  const pointsRef = useRef<THREE.Points>(null!)
  const materialRef = useRef<THREE.ShaderMaterial>(null!)

  const geometry = useMemo(() => {
    const isMobile = getState().isMobile
    const count = isMobile ? Math.floor(PARTICLE_COUNT * 0.25) : PARTICLE_COUNT
    const positions = new Float32Array(count * 3)
    const scales = new Float32Array(count)
    const phases = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = Math.pow(Math.random(), 0.5) * 8

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      positions[i * 3 + 2] = r * Math.cos(phi)

      scales[i] = Math.random() * 2 + 0.5
      phases[i] = Math.random()
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aOffset', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1))
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
    return geo
  }, [])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScrollProgress: { value: 0 },
      uChapterProgress: { value: 0 },
      uMouse: { value: new THREE.Vector2() },
      uContraction: { value: 0 },
    }),
    []
  )

  useFrame((_, delta) => {
    const { scrollProgress, chapter, chapterProgress, mouseX, mouseY } = getState()
    const mat = materialRef.current
    if (!mat) return

    mat.uniforms.uTime.value += delta
    mat.uniforms.uScrollProgress.value = scrollProgress
    mat.uniforms.uChapterProgress.value = chapterProgress
    mat.uniforms.uMouse.value.set(mouseX, mouseY)
    mat.uniforms.uContraction.value = smoothstep(0, 1, chapterProgress) * (chapter === 0 ? 1 : 0)

    if (pointsRef.current) {
      pointsRef.current.visible = scrollProgress < 0.22
    }
  })

  return (
    <points ref={pointsRef} position={[0, 0, 0]} geometry={geometry}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={particleVertex}
        fragmentShader={particleFragment}
        uniforms={uniforms}
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  )
}
