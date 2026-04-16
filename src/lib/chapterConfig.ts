//=============================================================================
// chapterConfig — Single source of truth for all chapter data
//
// Centralises chapter count, names, subtitles, and scroll ranges so
// every consumer references one file instead of hardcoding numbers.
//=============================================================================

export const CHAPTER_COUNT = 6

export interface ChapterDef {
  id: number
  name: string
  number: string
  subtitle: string
  scrollStart: number
  scrollEnd: number
}

export const chapters: ChapterDef[] = [
  { id: 0, name: 'ORIGIN',    number: 'I',   subtitle: 'Everything begins with chaos',  scrollStart: 0.00, scrollEnd: 0.20 },
  { id: 1, name: 'MATTER',    number: 'II',  subtitle: 'Form emerges from chaos',       scrollStart: 0.12, scrollEnd: 0.38 },
  { id: 2, name: 'TERRAIN',   number: 'III', subtitle: 'Structure becomes reality',     scrollStart: 0.30, scrollEnd: 0.55 },
  { id: 3, name: 'ORBIT',     number: 'IV',  subtitle: 'Systems begin to move',         scrollStart: 0.47, scrollEnd: 0.70 },
  { id: 4, name: 'MULTIVERS', number: 'V',   subtitle: 'Infinite paths collide',        scrollStart: 0.62, scrollEnd: 0.85 },
  { id: 5, name: 'VOID',      number: 'VI',  subtitle: 'Everything returns to nothing', scrollStart: 0.78, scrollEnd: 1.00 },
]

/** Midpoint of each chapter's scroll range (useful for scroll progress dots) */
export const chapterMidpoints = chapters.map((c) => (c.scrollStart + c.scrollEnd) / 2)
