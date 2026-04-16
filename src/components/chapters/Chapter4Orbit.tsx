//=============================================================================
// Chapter4Orbit — "Systems begin to move"
//
// Fourth chapter of the AETHER journey (scroll 0.47 → 0.70).
// A cosmic orbital system featuring:
//   • Central glowing star (noise-distorted sphere, warm tones)
//   • 4 orbital rings at different inclinations
//   • 20 small orbiting bodies following elliptical paths
//   • Orbital dust particles
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getState } from '@/stores/useStore'
import { smoothstep } from '@/lib/mathUtils'
import orbitVertex from '@/shaders/orbit/vertex.glsl'
import orbitFragment from '@/shaders/orbit/fragment.glsl'

//-- Component ----------------------------------------------------------------
export default function Chapter4Orbit() {
  const starRef = useRef<THREE.Mesh>(null!)
  const materialRef = useRef<THREE.ShaderMaterial>(null!)
  const groupRef = useRef<THREE.Group>(null!)
  const ringsRef = useRef<THREE.Group>(null!)
  const bodiesRef = useRef<THREE.Group>(null!)
  const dustRef = useRef<THREE.Points>(null!)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 0 },
    }),
    []
  )

  // Orbital ring definitions
  const rings = useMemo(() => [
    { radius: 4, tilt: [0.3, 0, 0] as [number, number, number] },
    { radius: 6, tilt: [0.8, 0.3, 0] as [number, number, number] },
    { radius: 8.5, tilt: [-0.2, 0.6, 0.2] as [number, number, number] },
    { radius: 11, tilt: [0.5, -0.4, 0.3] as [number, number, number] },
  ], [])

  // Orbiting bodies definitions
  const bodies = useMemo(() => {
    return Array.from({ length: 20 }, (_, i) => ({
      ringIdx: i % rings.length,
      phase: (i / 20) * Math.PI * 2 + Math.random() * 0.5,
      speed: 0.2 + Math.random() * 0.3,
      size: 0.05 + Math.random() * 0.1,
      yOffset: (Math.random() - 0.5) * 0.5,
    }))
  }, [rings.length])

  // Dust particles
  const dustGeometry = useMemo(() => {
    const count = 1500
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = 3 + Math.random() * 12
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.3
      positions[i * 3 + 2] = r * Math.cos(phi)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return geo
  }, [])

  useFrame((_, delta) => {
    const { scrollProgress } = getState()
    const mat = materialRef.current
    if (!mat) return

    mat.uniforms.uTime.value += delta
    const intensity = smoothstep(0, 1, (scrollProgress - 0.50) / 0.15)
    mat.uniforms.uIntensity.value = intensity

    const visible = scrollProgress > 0.47 && scrollProgress < 0.70

    if (groupRef.current) groupRef.current.visible = visible

    if (starRef.current) {
      starRef.current.scale.setScalar(0.8 + intensity * 0.5)
    }

    if (ringsRef.current) {
      ringsRef.current.rotation.y += delta * 0.05
    }

    // Animate orbiting bodies
    if (bodiesRef.current) {
      const time = mat.uniforms.uTime.value
      bodiesRef.current.children.forEach((child, i) => {
        const b = bodies[i]
        const ring = rings[b.ringIdx]
        const angle = time * b.speed + b.phase
        child.position.set(
          Math.cos(angle) * ring.radius,
          b.yOffset + Math.sin(angle * 0.5) * 0.5,
          Math.sin(angle) * ring.radius,
        )
      })
    }

    if (dustRef.current) {
      dustRef.current.rotation.y += delta * 0.02
    }
  })

  return (
    <group ref={groupRef} position={[0, 3, -40]}>
      {/* Central star */}
      <mesh ref={starRef}>
        <sphereGeometry args={[1.2, 48, 48]} />
        <shaderMaterial
          ref={materialRef}
          vertexShader={orbitVertex}
          fragmentShader={orbitFragment}
          uniforms={uniforms}
          transparent
        />
      </mesh>
      <pointLight color="#ffa040" intensity={4} distance={25} />
      <pointLight color="#1e3a8a" intensity={2} distance={18} position={[3, 1, 0]} />

      {/* Orbital rings */}
      <group ref={ringsRef}>
        {rings.map((ring, i) => (
          <mesh key={i} rotation={ring.tilt}>
            <torusGeometry args={[ring.radius, 0.015, 8, 128]} />
            <meshBasicMaterial
              color="#6366f1"
              transparent
              opacity={0.25}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>

      {/* Orbiting bodies */}
      <group ref={bodiesRef}>
        {bodies.map((b, i) => (
          <mesh key={i}>
            <sphereGeometry args={[b.size, 12, 12]} />
            <meshBasicMaterial
              color="#14b8a6"
              transparent
              opacity={0.9}
            />
          </mesh>
        ))}
      </group>

      {/* Dust particles */}
      <points ref={dustRef} geometry={dustGeometry}>
        <pointsMaterial
          size={0.06}
          color="#6366f1"
          transparent
          opacity={0.3}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  )
}
