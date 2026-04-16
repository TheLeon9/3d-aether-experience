//=============================================================================
// Chapter2Form — "Geometry awakens"
//
// Second chapter of the AETHER journey (scroll 0.15 → 0.60).
// Morphs between four platonic solids in real time:
//   Icosahedron → Octahedron → TorusKnot → Dodecahedron
//
// Key visual elements:
//   • Custom morph shader with Simplex noise displacement
//   • Mouse-attracted vertex deformation
//   • Fresnel-based colour blending (amber ↔ magenta)
//   • White wireframe overlay for depth
//   • Five orbiting satellite orbs
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getState } from '@/stores/useStore'
import { smoothstep } from '@/lib/mathUtils'
import morphVertex from '@/shaders/morphing/vertex.glsl'
import morphFragment from '@/shaders/morphing/fragment.glsl'

//-- Helpers ------------------------------------------------------------------

/**
 * createGeometry
 * Expands (or wraps) a geometry's vertex buffer to a target vertex count
 * so all morph targets share the same attribute length.
 */
function createGeometry(geo: THREE.BufferGeometry, targetVertexCount: number) {
  const nonIndexed = geo.index ? geo.toNonIndexed() : geo
  const positions = nonIndexed.attributes.position.array as Float32Array
  const result = new Float32Array(targetVertexCount * 3)
  for (let i = 0; i < targetVertexCount; i++) {
    const srcIdx = (i % (positions.length / 3)) * 3
    result[i * 3] = positions[srcIdx]
    result[i * 3 + 1] = positions[srcIdx + 1]
    result[i * 3 + 2] = positions[srcIdx + 2]
  }
  if (nonIndexed !== geo) nonIndexed.dispose()
  return result
}

//-- Component ----------------------------------------------------------------
export default function Chapter2Form() {
  const meshRef = useRef<THREE.Mesh>(null!)
  const materialRef = useRef<THREE.ShaderMaterial>(null!)
  const wireframeRef = useRef<THREE.LineSegments>(null!)

  const geometry = useMemo(() => {
    const detail = 20
    const geoA = new THREE.IcosahedronGeometry(2, detail)
    const geoB = new THREE.OctahedronGeometry(2, detail)
    const geoC = new THREE.TorusKnotGeometry(1.5, 0.5, 128, 32)
    const geoD = new THREE.DodecahedronGeometry(2, detail)

    const baseNonIndexed = geoA.index ? geoA.toNonIndexed() : geoA
    const vertexCount = baseNonIndexed.attributes.position.count

    const posB = createGeometry(geoB, vertexCount)
    const posC = createGeometry(geoC, vertexCount)
    const posD = createGeometry(geoD, vertexCount)

    baseNonIndexed.setAttribute('aPositionB', new THREE.BufferAttribute(posB, 3))
    baseNonIndexed.setAttribute('aPositionC', new THREE.BufferAttribute(posC, 3))
    baseNonIndexed.setAttribute('aPositionD', new THREE.BufferAttribute(posD, 3))

    geoA.dispose(); geoB.dispose(); geoC.dispose(); geoD.dispose()
    return baseNonIndexed
  }, [])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMorphProgress: { value: 0 },
      uMouse: { value: new THREE.Vector2() },
      uColorPrimary: { value: new THREE.Color('#f59e0b') },
      uColorSecondary: { value: new THREE.Color('#ec4899') },
    }),
    []
  )

  useFrame((_, delta) => {
    const { scrollProgress, mouseX, mouseY } = getState()
    const mat = materialRef.current
    if (!mat) return

    mat.uniforms.uTime.value += delta
    mat.uniforms.uMouse.value.set(mouseX, mouseY)
    mat.uniforms.uMorphProgress.value = smoothstep(0, 1, (scrollProgress - 0.15) / 0.20)

    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.2
      meshRef.current.rotation.x = Math.sin(mat.uniforms.uTime.value * 0.3) * 0.1
      meshRef.current.visible = scrollProgress > 0.12 && scrollProgress < 0.38
    }
    if (wireframeRef.current) {
      wireframeRef.current.rotation.copy(meshRef.current.rotation)
      wireframeRef.current.visible = meshRef.current.visible
    }
  })

  return (
    <group position={[0, 3, -10]}>
      <mesh ref={meshRef} geometry={geometry}>
        <shaderMaterial
          ref={materialRef}
          vertexShader={morphVertex}
          fragmentShader={morphFragment}
          uniforms={uniforms}
          transparent
          side={THREE.DoubleSide}
        />
      </mesh>
      <lineSegments ref={wireframeRef}>
        <wireframeGeometry args={[new THREE.IcosahedronGeometry(2.05, 4)]} />
        <lineBasicMaterial color="#ffffff" transparent opacity={0.08} />
      </lineSegments>
      {[0, 1, 2, 3, 4].map((i) => (
        <SatelliteOrb key={i} index={i} />
      ))}
    </group>
  )
}

//-- SatelliteOrb — small glowing sphere orbiting the main shape --------------
function SatelliteOrb({ index }: { index: number }) {
  const ref = useRef<THREE.Mesh>(null!)
  const elapsed = useRef(0)
  const angle = (index / 5) * Math.PI * 2
  const radius = 4 + index * 0.3

  useFrame((_, delta) => {
    if (!ref.current) return
    elapsed.current += delta
    const t = elapsed.current * 0.5 + angle
    ref.current.position.set(Math.cos(t) * radius, Math.sin(t * 0.7) * 1.5, Math.sin(t) * radius)
    ref.current.visible = getState().scrollProgress > 0.14 && getState().scrollProgress < 0.36
  })

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.1, 16, 16]} />
      <meshBasicMaterial color="#f59e0b" transparent opacity={0.8} />
    </mesh>
  )
}
