//=============================================================================
// Chapter6VoidEnd — "Everything returns to nothing"
//
// Final chapter of the AETHER journey (scroll 0.78 → 1.00).
// A dissolution scene — the inverse of the Origin chapter:
//   • Particles expand outward and fade to black
//   • Central dark sphere (black hole visual)
//   • Event horizon ring (torus with fresnel transparency)
//   • Scene progressively darkens toward total black
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getState } from '@/stores/useStore'
import { smoothstep } from '@/lib/mathUtils'
import voidEndVertex from '@/shaders/voidEnd/vertex.glsl'
import voidEndFragment from '@/shaders/voidEnd/fragment.glsl'

//-- Constants ----------------------------------------------------------------
const PARTICLE_COUNT = 30000

//-- Component ----------------------------------------------------------------
export default function Chapter6VoidEnd() {
  const pointsRef = useRef<THREE.Points>(null!)
  const materialRef = useRef<THREE.ShaderMaterial>(null!)
  const groupRef = useRef<THREE.Group>(null!)
  const holeRef = useRef<THREE.Mesh>(null!)
  const horizonRef = useRef<THREE.Mesh>(null!)
  const glowRef = useRef<THREE.Mesh>(null!)

  const geometry = useMemo(() => {
    const isMobile = getState().isMobile
    const count = isMobile ? Math.floor(PARTICLE_COUNT * 0.25) : PARTICLE_COUNT
    const positions = new Float32Array(count * 3)
    const scales = new Float32Array(count)
    const phases = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = Math.pow(Math.random(), 0.5) * 6

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      positions[i * 3 + 2] = r * Math.cos(phi)

      scales[i] = Math.random() * 1.5 + 0.3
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
      uExpansion: { value: 0 },
      uMouse: { value: new THREE.Vector2() },
    }),
    []
  )

  useFrame((_, delta) => {
    const { scrollProgress, mouseX, mouseY } = getState()
    const mat = materialRef.current
    if (!mat) return

    mat.uniforms.uTime.value += delta
    mat.uniforms.uMouse.value.set(mouseX, mouseY)

    const expansion = smoothstep(0, 1, (scrollProgress - 0.82) / 0.15)
    mat.uniforms.uExpansion.value = expansion

    const visible = scrollProgress > 0.78

    if (groupRef.current) groupRef.current.visible = visible

    if (holeRef.current) {
      const holeScale = 0.3 + expansion * 1.5
      holeRef.current.scale.setScalar(holeScale)
    }

    if (horizonRef.current) {
      horizonRef.current.rotation.x += delta * 0.15
      horizonRef.current.rotation.z += delta * 0.08
      const horizonOpacity = smoothstep(0, 1, (scrollProgress - 0.80) / 0.1) * (1 - expansion * 0.7)
      const horizonMat = horizonRef.current.material as THREE.MeshBasicMaterial
      horizonMat.opacity = horizonOpacity * 0.4
    }

    // Luminous center point — fades in with the scene, holds, fades out at the very end
    if (glowRef.current) {
      const fadeIn = smoothstep(0, 1, (scrollProgress - 0.78) / 0.04)
      const fadeOut = 1 - smoothstep(0, 1, (scrollProgress - 0.96) / 0.04)
      const glowMat = glowRef.current.material as THREE.MeshBasicMaterial
      glowMat.opacity = fadeIn * fadeOut * 0.8
      glowRef.current.scale.setScalar(0.15 + Math.sin(mat.uniforms.uTime.value * 2) * 0.03)
    }
  })

  return (
    <group ref={groupRef} position={[0, 0, -75]}>
      {/* Dissolving particle cloud */}
      <points ref={pointsRef} geometry={geometry}>
        <shaderMaterial
          ref={materialRef}
          vertexShader={voidEndVertex}
          fragmentShader={voidEndFragment}
          uniforms={uniforms}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Black hole sphere */}
      <mesh ref={holeRef}>
        <sphereGeometry args={[1, 48, 48]} />
        <meshBasicMaterial color="#000000" />
      </mesh>

      {/* Luminous center point — positioned slightly forward so it's not occluded by the black hole */}
      <mesh ref={glowRef} position={[0, 0, 1]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.8}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Event horizon ring */}
      <mesh ref={horizonRef}>
        <torusGeometry args={[3, 0.08, 32, 128]} />
        <meshBasicMaterial
          color="#312e81"
          transparent
          opacity={0.4}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Dim ambient light */}
      <pointLight color="#1e1b4b" intensity={1} distance={15} />
    </group>
  )
}
