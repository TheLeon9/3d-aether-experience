//=============================================================================
// LoadingScreen — Simulated loading bar with GSAP fade-out
//
// Shows a full-screen black overlay with the "AETHER" title and a
// gradient progress bar. Progress increments randomly every 200 ms
// to mimic asset loading.
//
// Once the bar reaches 100 % the screen fades out over 1.2 s and
// sets isLoaded = true in the global store, which triggers the
// ScrollIndicator to appear.
//=============================================================================
'use client'

//-- Imports ------------------------------------------------------------------
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { setState } from '@/stores/useStore'

//-- Component ----------------------------------------------------------------
export default function LoadingScreen() {
  const screenRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    let current = 0
    const interval = setInterval(() => {
      current += Math.random() * 15 + 5
      if (current >= 100) {
        current = 100
        clearInterval(interval)
        setTimeout(() => {
          if (screenRef.current) {
            gsap.to(screenRef.current, {
              opacity: 0,
              duration: 1.2,
              ease: 'power2.inOut',
              onComplete: () => {
                setVisible(false)
                setState({ isLoaded: true })
              },
            })
          }
        }, 400)
      }
      setProgress(Math.min(current, 100))
    }, 200)
    return () => clearInterval(interval)
  }, [])

  if (!visible) return null

  return (
    <div
      ref={screenRef}
      className="loading-screen"
      role="status"
      aria-label="Loading experience"
    >
      <h1 className="loading-title" style={{ textTransform: 'uppercase' }}>
        AETHER
      </h1>
      <div
        className="loading-bar-track"
        role="progressbar"
        aria-label="Loading progress"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="loading-bar-fill" style={{ width: `${progress}%` }} />
      </div>
      <p className="loading-caption" style={{ textTransform: 'uppercase' }}>
        Loading experience
      </p>
    </div>
  )
}
