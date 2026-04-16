//=============================================================================
// Overlay — 2D UI layer rendered on top of the WebGL canvas
//
// Assembles the overlay sub-components:
//   • LoadingScreen   — full-screen loading bar (z-index 100)
//   • ChapterTitle    — animated chapter name reveal (unique positions)
//   • ScrollIndicator — "Scroll to explore" hint at top center
//   • AetherTitle     — persistent brand mark top-right
//   • SoundToggle     — audio toggle bottom-left
//   • ScrollProgress  — vertical progress bar with chapter dots
//   • CustomCursor    — smooth ring cursor with trail
//   • EasterEgg       — click-triggered particle burst
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import LoadingScreen from '@/components/overlay/LoadingScreen'
import CustomCursor from '@/components/overlay/CustomCursor'
import ChapterTitle from '@/components/overlay/ChapterTitle'
import ScrollIndicator from '@/components/overlay/ScrollIndicator'
import ScrollProgress from '@/components/overlay/ScrollProgress'
import AetherTitle from '@/components/overlay/AetherTitle'
import SoundToggle from '@/components/overlay/SoundToggle'
import Logo from '@/components/overlay/Logo'
import ChapterNames from '@/components/overlay/ChapterNames'
import EasterEgg from '@/components/overlay/EasterEgg'
import AudioController from '@/components/overlay/AudioController'

//-- Component ----------------------------------------------------------------
export default function Overlay() {
  return (
    <>
      <LoadingScreen />
      <div className="overlay-layer">
        <ChapterTitle />
        <ScrollIndicator />
        <AetherTitle />
        <Logo />
        <SoundToggle />
      </div>
      <ScrollProgress />
      <ChapterNames />
      <EasterEgg />
      <CustomCursor />
      <AudioController />
    </>
  )
}
