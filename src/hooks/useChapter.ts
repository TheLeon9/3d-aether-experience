//=============================================================================
// useChapter — Combined chapter state + interpolated color palette
//
// Merges scroll progress data with the dynamically blended color palette
// so any component that needs "where am I + what colors should I use"
// can call a single hook.
//=============================================================================

//-- Imports ------------------------------------------------------------------
import { useMemo } from 'react'
import { useScrollProgress } from '@/hooks/useScrollProgress'
import { interpolatePalette } from '@/lib/colorPalettes'

//-- Hook ---------------------------------------------------------------------
export function useChapter() {
  const { scrollProgress, chapter, chapterProgress } = useScrollProgress()
  const palette = useMemo(() => interpolatePalette(scrollProgress), [scrollProgress])
  return { chapter, chapterProgress, scrollProgress, palette }
}
