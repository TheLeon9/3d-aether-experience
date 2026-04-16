//=============================================================================
// useScrollProgress — Convenience hook for scroll-related state
//
// Bundles the three scroll values (progress, chapter, chapterProgress)
// into a single object so consuming components can destructure once
// instead of calling useStoreSelector three times.
//=============================================================================

//-- Imports ------------------------------------------------------------------
import { useStoreSelector } from '@/stores/useStore'

//-- Hook ---------------------------------------------------------------------
export function useScrollProgress() {
  const scrollProgress = useStoreSelector((s) => s.scrollProgress)
  const chapter = useStoreSelector((s) => s.chapter)
  const chapterProgress = useStoreSelector((s) => s.chapterProgress)
  return { scrollProgress, chapter, chapterProgress }
}
