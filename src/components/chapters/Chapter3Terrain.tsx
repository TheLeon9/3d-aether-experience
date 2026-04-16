//=============================================================================
// Chapter3Terrain — "Worlds emerge from chaos"
//
// Third chapter of the AETHER journey (scroll 0.42 → 0.80).
// Generates a procedural landscape using Fractional Brownian Motion
// (FBM) noise in a vertex shader applied to a 60×60 plane (256² segments).
//
// Visual layers:
//   • Terrain mesh — height-coloured from deep green to snowy peaks
//   • 2 000-point mist particle system (additive blending)
//   • Atmosphere dome — translucent sphere wrapping the scene
//
// The terrain amplitude fades in and out with scroll so the landscape
// "emerges from" and "sinks back into" the fog.
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getState } from '@/stores/useStore'
import { smoothstep } from '@/lib/mathUtils'
import terrainVertex from '@/shaders/terrain/vertex.glsl'
import terrainFragment from '@/shaders/terrain/fragment.glsl'

//-- Component ----------------------------------------------------------------
export default function Chapter3Terrain() {
  const meshRef = useRef<THREE.Mesh>(null!)
  const materialRef = useRef<THREE.ShaderMaterial>(null!)
  const mistRef = useRef<THREE.Points>(null!)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmplitude: { value: 0 },
      uMouse: { value: new THREE.Vector2() },
      uFogColor: { value: new THREE.Color('#0a1a0a') },
    }),
    []
  )

  const mistGeometry = useMemo(() => {
    const count = 2000
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 60
      positions[i * 3 + 1] = Math.random() * 6
      positions[i * 3 + 2] = (Math.random() - 0.5) * 60
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return geo
  }, [])

  useFrame((_, delta) => {
    const { scrollProgress, mouseX, mouseY } = getState()
    const mat = materialRef.current
    if (!mat) return

    mat.uniforms.uTime.value += delta
    mat.uniforms.uMouse.value.set(mouseX, mouseY)

    const emergence = smoothstep(0, 1, (scrollProgress - 0.33) / 0.1)
    const fadeOut = 1 - smoothstep(0, 1, (scrollProgress - 0.50) / 0.05)
    mat.uniforms.uAmplitude.value = emergence * fadeOut * 5.0

    if (meshRef.current) {
      meshRef.current.visible = scrollProgress > 0.30 && scrollProgress < 0.55
    }
    if (mistRef.current) {
      mistRef.current.visible = scrollProgress > 0.32 && scrollProgress < 0.53
      mistRef.current.rotation.y += delta * 0.02
    }
  })

  return (
    <group position={[0, -2, -25]}>
      <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 60, 256, 256]} />
        <shaderMaterial
          ref={materialRef}
          vertexShader={terrainVertex}
          fragmentShader={terrainFragment}
          uniforms={uniforms}
          side={THREE.DoubleSide}
        />
      </mesh>
      <points ref={mistRef} geometry={mistGeometry}>
        <pointsMaterial
          size={0.15}
          color="#aaccaa"
          transparent
          opacity={0.3}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
      <mesh position={[0, 15, 0]}>
        <sphereGeometry args={[30, 32, 32]} />
        <meshBasicMaterial color="#0a1a0a" side={THREE.BackSide} transparent opacity={0.5} />
      </mesh>
    </group>
  )
}
