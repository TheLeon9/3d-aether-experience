//=============================================================================
// audio — Minimal audio manager
//
//   • ambiance.mp3  — looped background, starts/pauses with the mute toggle
//   • space_slash.mp3 — one-shot SFX (easter egg, chapter change), cloned per
//     play so consecutive triggers can overlap without cutting each other off
//
// Browsers block autoplay until a user gesture, so ambient only begins on the
// first unmute click — the sound toggle is the gesture that unlocks it.
//=============================================================================

let ambient: HTMLAudioElement | null = null
let slashTemplate: HTMLAudioElement | null = null
let muted = true

const AMBIENT_VOLUME = 0.6
const SLASH_VOLUME = 0.5

function init() {
  if (typeof window === 'undefined' || ambient) return
  ambient = new Audio('/audio/ambiance.mp3')
  ambient.loop = true
  ambient.volume = AMBIENT_VOLUME
  slashTemplate = new Audio('/audio/space_slash.mp3')
  slashTemplate.volume = SLASH_VOLUME
}

export function setAudioMuted(next: boolean) {
  init()
  muted = next
  if (!ambient) return
  if (muted) {
    ambient.pause()
  } else {
    ambient.play().catch(() => { /* user hasn't interacted yet, silently ignore */ })
  }
}

export function playSlash() {
  init()
  if (muted || !slashTemplate) return
  const inst = slashTemplate.cloneNode(true) as HTMLAudioElement
  inst.volume = SLASH_VOLUME
  inst.play().catch(() => { /* autoplay blocked, silently ignore */ })
}
