//=============================================================================
// colorPalettes — Chapter-based color system
//
// Defines six discrete palettes (one per chapter) and exposes an
// interpolation function that smoothly blends between them based on
// global scroll progress.
//
// Each palette controls: primary, secondary, accent, fog, background.
// THREE.Color.lerp() is used so transitions look perceptually smooth.
//=============================================================================

//-- Imports ------------------------------------------------------------------
import * as THREE from 'three'
import { CHAPTER_COUNT } from '@/lib/chapterConfig'

//-- Palette definitions ------------------------------------------------------
export const palettes = [
  // Chapter 1 — Origin (indigo / purple / cyan) — flashy electric cyan
  { primary: '#4f46e5', secondary: '#7c3aed', accent: '#00F5FF', fog: '#0a0a1a', background: '#050510' },
  // Chapter 2 — Matter (amber / magenta / white) — flashy hot pink
  { primary: '#f59e0b', secondary: '#FF2E63', accent: '#FF3D9A', fog: '#1a0a10', background: '#100510' },
  // Chapter 3 — Terrain (green / brown / grey) — flashy neon green
  { primary: '#22c55e', secondary: '#7A4D2E', accent: '#39FF14', fog: '#0a1a0a', background: '#050f05' },
  // Chapter 4 — Orbit (deep blue / indigo / teal) — flashy electric blue
  { primary: '#2E5BFF', secondary: '#6366f1', accent: '#00BFFF', fog: '#050a1a', background: '#030510' },
  // Chapter 5 — Multivers (white / blue / gold) — flashy gold
  { primary: '#ffffff', secondary: '#3b82f6', accent: '#FFD700', fog: '#0a0a1a', background: '#050510' },
  // Chapter 6 — Void End (dark indigo / deep purple / faint white) — flashy electric violet
  { primary: '#1e1b4b', secondary: '#312e81', accent: '#B026FF', fog: '#020208', background: '#010105' },
]



//-- RGB type for CSS consumers -----------------------------------------------
export interface RGB { r: number; g: number; b: number }

function hexToRgb(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

function lerpRgb(a: RGB, b: RGB, t: number): RGB {
  return {
    r: Math.round(a.r + (b.r - a.r) * t),
    g: Math.round(a.g + (b.g - a.g) * t),
    b: Math.round(a.b + (b.b - a.b) * t),
  }
}

//-- CSS-friendly interpolation (no THREE.js dependency) ----------------------

/**
 * interpolatePaletteCss
 * Same logic as interpolatePalette but returns plain RGB tuples
 * suitable for building css rgb()/rgba() strings in overlay components.
 */
export function interpolatePaletteCss(progress: number) {
  const chapter = Math.min(Math.floor(progress * CHAPTER_COUNT), CHAPTER_COUNT - 1)
  const next = Math.min(chapter + 1, CHAPTER_COUNT - 1)
  const t = (progress * CHAPTER_COUNT) - chapter
  const p = palettes[chapter]
  const n = palettes[next]

  return {
    primary: lerpRgb(hexToRgb(p.primary), hexToRgb(n.primary), t),
    secondary: lerpRgb(hexToRgb(p.secondary), hexToRgb(n.secondary), t),
    accent: lerpRgb(hexToRgb(p.accent), hexToRgb(n.accent), t),
  }
}

//-- Reusable temp colors (avoids allocations every frame) --------------------
const tmpA = new THREE.Color()
const tmpB = new THREE.Color()

//-- Interpolation ------------------------------------------------------------

/**
 * interpolatePalette
 * Blends two adjacent chapter palettes based on global scroll progress.
 *
 * @param {number} progress - Normalised scroll position (0 → 1)
 * @returns {object} Interpolated palette with THREE.Color values
 */
export function interpolatePalette(progress: number) {
  const chapter = Math.min(Math.floor(progress * CHAPTER_COUNT), CHAPTER_COUNT - 1)
  const next = Math.min(chapter + 1, CHAPTER_COUNT - 1)
  const t = (progress * CHAPTER_COUNT) - chapter
  const p = palettes[chapter]
  const n = palettes[next]

  return {
    primary: tmpA.set(p.primary).lerp(tmpB.set(n.primary), t).clone(),
    secondary: tmpA.set(p.secondary).lerp(tmpB.set(n.secondary), t).clone(),
    accent: tmpA.set(p.accent).lerp(tmpB.set(n.accent), t).clone(),
    fog: tmpA.set(p.fog).lerp(tmpB.set(n.fog), t).clone(),
    background: tmpA.set(p.background).lerp(tmpB.set(n.background), t).clone(),
  }
}
