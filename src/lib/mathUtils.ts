//=============================================================================
// mathUtils — Shared maths helpers used across the project
//
// Pure, stateless functions for interpolation and value mapping.
// Mirror common GLSL built-ins so the mental model stays consistent
// between shader code and TypeScript code.
//=============================================================================

/**
 * lerp
 * Linear interpolation between two values.
 *
 * @param {number} a - Start value
 * @param {number} b - End value
 * @param {number} t - Interpolant (0 → a, 1 → b)
 * @returns {number}
 */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

/**
 * clamp
 * Restricts a value to a given range.
 *
 * @param {number} value - Input
 * @param {number} min   - Lower bound
 * @param {number} max   - Upper bound
 * @returns {number}
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

/**
 * smoothstep
 * Hermite interpolation (GLSL smoothstep equivalent).
 *
 * @param {number} edge0 - Lower edge
 * @param {number} edge1 - Upper edge
 * @param {number} x     - Input value
 * @returns {number} 0 → 1 with smooth ease-in / ease-out
 */
export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

/**
 * inverseLerp
 * Returns where `v` sits between `a` and `b` as a 0 → 1 ratio.
 *
 * @param {number} a - Range start
 * @param {number} b - Range end
 * @param {number} v - Value to locate
 * @returns {number}
 */
export function inverseLerp(a: number, b: number, v: number): number {
  return clamp((v - a) / (b - a), 0, 1)
}

/**
 * remap
 * Maps a value from one range to another.
 *
 * @param {number} inMin  - Source range start
 * @param {number} inMax  - Source range end
 * @param {number} outMin - Target range start
 * @param {number} outMax - Target range end
 * @param {number} value  - Input value
 * @returns {number}
 */
export function remap(
  inMin: number, inMax: number,
  outMin: number, outMax: number,
  value: number
): number {
  const t = inverseLerp(inMin, inMax, value)
  return lerp(outMin, outMax, t)
}
