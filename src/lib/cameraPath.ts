//=============================================================================
// cameraPath — Catmull-Rom spline definitions for the camera journey
//
// Two parallel splines define the camera's behaviour over scroll:
//   • cameraPath  — where the camera is positioned
//   • lookAtPath  — where the camera looks
//
// Both use centripetal parameterisation (tension 0.5) to avoid sharp
// direction changes. Thirteen waypoints guide the camera from the origin
// (z = 15) through six chapters down to the void end (z = −80).
//=============================================================================

//-- Imports ------------------------------------------------------------------
import * as THREE from 'three'

//-- Position waypoints -------------------------------------------------------
const waypoints = [
  // Chapter 1 — Origin (particle cloud)
  new THREE.Vector3(0, 2, 15),
  new THREE.Vector3(-3, 3, 8),
  // Chapter 2 — Matter (morphing form)
  new THREE.Vector3(-5, 5, 0),
  new THREE.Vector3(0, 4, -8),
  // Chapter 3 — Terrain
  new THREE.Vector3(5, 6, -15),
  new THREE.Vector3(3, 8, -25),
  // Chapter 4 — Orbit (sweeping arc)
  new THREE.Vector3(-4, 6, -35),
  new THREE.Vector3(0, 4, -42),
  new THREE.Vector3(4, 5, -48),
  // Chapter 5 — Multivers (convergence)
  new THREE.Vector3(0, 3, -55),
  new THREE.Vector3(0, 2, -62),
  // Chapter 6 — Void End (descent)
  new THREE.Vector3(0, 1, -72),
  new THREE.Vector3(0, 0, -80),
]

export const cameraPath = new THREE.CatmullRomCurve3(waypoints, false, 'centripetal', 0.5)

//-- LookAt waypoints ---------------------------------------------------------
const lookAtPoints = [
  // Chapter 1 — Origin
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(0, 0, 0),
  // Chapter 2 — Matter
  new THREE.Vector3(0, 3, -10),
  new THREE.Vector3(0, 3, -10),
  // Chapter 3 — Terrain
  new THREE.Vector3(0, 2, -25),
  new THREE.Vector3(0, 0, -25),
  // Chapter 4 — Orbit
  new THREE.Vector3(0, 3, -40),
  new THREE.Vector3(0, 3, -42),
  new THREE.Vector3(0, 3, -45),
  // Chapter 5 — Multivers
  new THREE.Vector3(0, 2, -58),
  new THREE.Vector3(0, 2, -62),
  // Chapter 6 — Void End
  new THREE.Vector3(0, 0, -75),
  new THREE.Vector3(0, 0, -80),
]

export const lookAtPath = new THREE.CatmullRomCurve3(lookAtPoints, false, 'centripetal', 0.5)

//-- Public API ---------------------------------------------------------------

/**
 * getCameraTransform
 * Returns the camera position and lookAt target for a given scroll progress.
 *
 * @param {number} progress - Normalised scroll position (0 → 1)
 * @returns {{ position: THREE.Vector3, lookAt: THREE.Vector3 }}
 */
export function getCameraTransform(progress: number) {
  const t = Math.max(0, Math.min(1, progress))
  return { position: cameraPath.getPoint(t), lookAt: lookAtPath.getPoint(t) }
}
