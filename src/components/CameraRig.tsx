//=============================================================================
// CameraRig — Scroll-driven camera controller
//
// Moves the camera along a Catmull-Rom spline defined in cameraPath.ts.
// Mouse input adds a subtle parallax offset for depth and immersion.
//
// Uses exponential decay damping (1 − e^(−k·Δt)) instead of a fixed
// lerp factor so the smoothness is frame-rate independent.
//
// On the very first frame the camera teleports to the target position
// to avoid a visible "fly-in" on page load.
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { getState } from '@/stores/useStore'
import { getCameraTransform } from '@/lib/cameraPath'

//-- Reusable temp vectors (avoids allocations per frame) ---------------------
const _targetPos = new THREE.Vector3()
const _targetLookAt = new THREE.Vector3()

//-- Component ----------------------------------------------------------------
export default function CameraRig() {
  const { camera } = useThree()
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0))
  const initialized = useRef(false)

  useFrame((_, delta) => {
    const { scrollProgress, mouseX, mouseY } = getState()
    const { position, lookAt } = getCameraTransform(scrollProgress)
    _targetPos.copy(position)
    _targetLookAt.copy(lookAt)

    // Mouse parallax offset
    _targetPos.x += mouseX * 0.8
    _targetPos.y += mouseY * 0.4

    // Frame-rate-independent damping
    const dampFactor = 1 - Math.exp(-4 * delta)

    if (!initialized.current) {
      // Teleport on first frame to avoid fly-in
      camera.position.copy(_targetPos)
      currentLookAt.current.copy(_targetLookAt)
      initialized.current = true
    } else {
      camera.position.lerp(_targetPos, dampFactor)
      currentLookAt.current.lerp(_targetLookAt, dampFactor)
    }

    camera.lookAt(currentLookAt.current)
  })

  return null
}
