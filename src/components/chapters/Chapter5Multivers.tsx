//=============================================================================
// Chapter5Multivers — "Infinite paths collide"
//
// Fifth chapter of the AETHER journey (scroll 0.62 → 0.85).
// A pulsing central sphere draws 3 000 particles inward as the user
// approaches the convergence point.
//
// Visual layers:
//   • Central orb — noise-distorted sphere with Fresnel rim lighting
//   • 12 radiating light rays rotating slowly around the orb
//   • Convergent particles — collapse from a 15-unit shell to the core
//   • Two point lights (white + blue) for volumetric glow
//
// The uIntensity uniform drives everything: sphere scale, ray length,
// particle pull, and emissive brightness all grow together.
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getState } from '@/stores/useStore'
import { smoothstep } from '@/lib/mathUtils'
import convergenceVertex from '@/shaders/convergence/vertex.glsl'
import convergenceFragment from '@/shaders/convergence/fragment.glsl'

//-- Component ----------------------------------------------------------------
export default function Chapter5Multivers() {
  const orbRef = useRef<THREE.Mesh>(null!)
  const materialRef = useRef<THREE.ShaderMaterial>(null!)
  const raysRef = useRef<THREE.Group>(null!)
  const groupRef = useRef<THREE.Group>(null!)
  const convergeRef = useRef<THREE.Points>(null!)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 0 },
    }),
    []
  )

  const rays = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => ({
      angle: (i / 12) * Math.PI * 2,
      speed: 0.3 + Math.random() * 0.5,
    }))
  }, [])

  const { convergeGeometry, basePositions } = useMemo(() => {
    const count = 3000
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = 3 + Math.random() * 12
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      positions[i * 3 + 2] = r * Math.cos(phi)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return { convergeGeometry: geo, basePositions: positions.slice() }
  }, [])

  useFrame((_, delta) => {
    const { scrollProgress } = getState()
    const mat = materialRef.current
    if (!mat) return

    mat.uniforms.uTime.value += delta
    const intensity = smoothstep(0, 1, (scrollProgress - 0.68) / 0.15)
    mat.uniforms.uIntensity.value = intensity

    if (orbRef.current) {
      orbRef.current.scale.setScalar(0.5 + intensity * 2.0)
      orbRef.current.visible = scrollProgress > 0.62
    }

    if (raysRef.current) {
      raysRef.current.visible = scrollProgress > 0.65
      raysRef.current.rotation.z += delta * 0.1
      raysRef.current.children.forEach((child, i) => {
        const s = intensity * (0.5 + Math.sin(mat.uniforms.uTime.value * rays[i].speed + i) * 0.3)
        child.scale.set(s, 1 + intensity * 8, s)
      })
    }

    if (convergeRef.current) {
      convergeRef.current.visible = scrollProgress > 0.64
      const positions = convergeRef.current.geometry.attributes.position.array as Float32Array
      const pull = intensity * 0.95
      for (let i = 0; i < positions.length; i += 3) {
        positions[i] = basePositions[i] * (1 - pull)
        positions[i + 1] = basePositions[i + 1] * (1 - pull)
        positions[i + 2] = basePositions[i + 2] * (1 - pull)
      }
      convergeRef.current.geometry.attributes.position.needsUpdate = true
    }

    if (groupRef.current) {
      groupRef.current.visible = scrollProgress > 0.62 && scrollProgress < 0.85
    }
  })

  return (
    <group ref={groupRef} position={[0, 2, -58]}>
      <mesh ref={orbRef}>
        <sphereGeometry args={[1, 64, 64]} />
        <shaderMaterial
          ref={materialRef}
          vertexShader={convergenceVertex}
          fragmentShader={convergenceFragment}
          uniforms={uniforms}
          transparent
        />
      </mesh>
      <pointLight color="#ffffff" intensity={5} distance={20} />
      <pointLight color="#3b82f6" intensity={3} distance={15} position={[2, 1, 0]} />
      <group ref={raysRef}>
        {rays.map((ray, i) => (
          <mesh key={i} rotation={[0, 0, ray.angle]}>
            <boxGeometry args={[0.02, 1, 0.02]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.3} blending={THREE.AdditiveBlending} />
          </mesh>
        ))}
      </group>
      <points ref={convergeRef} geometry={convergeGeometry}>
        <pointsMaterial size={0.08} color="#ffffff" transparent opacity={0.6} blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>
    </group>
  )
}
