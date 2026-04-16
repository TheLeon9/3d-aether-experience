//=============================================================================
// AudioController — Fires one-shot SFX on chapter transitions
//
// Watches the store's `chapter` index. First render captures the initial
// value without playing; subsequent changes trigger a space_slash burst.
// Respects the global mute state (handled inside playSlash).
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { useEffect, useRef } from 'react'
import { useStoreSelector } from '@/stores/useStore'
import { playSlash } from '@/lib/audio'

//-- Component ----------------------------------------------------------------
export default function AudioController() {
  const chapter = useStoreSelector((s) => s.chapter)
  const isLoaded = useStoreSelector((s) => s.isLoaded)
  const prev = useRef(chapter)

  useEffect(() => {
    if (!isLoaded) {
      prev.current = chapter
      return
    }
    if (prev.current !== chapter) {
      playSlash()
      prev.current = chapter
    }
  }, [chapter, isLoaded])

  return null
}
