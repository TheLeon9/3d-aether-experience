//=============================================================================
// useStore — Lightweight global state manager
//
// Replaces heavier libraries (Zustand, Redux) with a minimal pub/sub
// pattern built on React 18's useSyncExternalStore.
//
// Tracks real-time data that drives the entire experience:
//   • Scroll progress & chapter information
//   • Mouse position & velocity
//   • Loading state, performance tier, device type
//
// Two ways to consume:
//   • getState()          — outside React (useFrame loops, event handlers)
//   • useStoreSelector()  — inside React (triggers re-render on change)
//=============================================================================

//-- Imports ------------------------------------------------------------------
import { useSyncExternalStore } from 'react'

//-- Types --------------------------------------------------------------------
export interface AppState {
  scrollProgress: number
  chapter: number
  chapterProgress: number
  mouseX: number
  mouseY: number
  mouseVelocity: number
  isLoaded: boolean
  performanceTier: 'high' | 'medium' | 'low'
  isMobile: boolean
  muted: boolean
}

//-- State & listeners --------------------------------------------------------
let state: AppState = {
  scrollProgress: 0,
  chapter: 0,
  chapterProgress: 0,
  mouseX: 0,
  mouseY: 0,
  mouseVelocity: 0,
  isLoaded: false,
  performanceTier: 'high',
  isMobile: typeof window !== 'undefined' && 'ontouchstart' in window,
  muted: true,
}

const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((l) => l())
}

//-- Public API ---------------------------------------------------------------

/** Read the current state snapshot (safe outside React). */
export function getState(): AppState {
  return state
}

/** Merge a partial update into the state and notify subscribers. */
export function setState(partial: Partial<AppState>) {
  state = { ...state, ...partial }
  notify()
}

//-- React integration --------------------------------------------------------
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

/** Subscribe to the full state (triggers re-render on any change). */
export function useStore(): AppState {
  return useSyncExternalStore(subscribe, getState, getState)
}

/** Subscribe to a derived slice of the state (re-renders only when slice changes). */
export function useStoreSelector<T>(selector: (s: AppState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(getState()),
    () => selector(getState())
  )
}
