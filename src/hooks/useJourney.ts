import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import { gsap } from '../three/gsap'
import { ScrollTrigger } from '../three/gsap'
import { JOURNEY_VH } from '../config/journey'

/** Shared, mutable journey state. The canvas reads it every frame. */
export const journey = {
  /** Raw scroll progress, 0 → 1. */
  target: 0,
  /** Damped progress the camera actually follows. */
  eased: 0,
  reduced: false,
}

let lenis: Lenis | null = null
export const getLenis = () => lenis

/**
 * Maps scroll onto a normalised progress with exponential damping, so the
 * camera carries inertia instead of snapping frame to frame. Damping is
 * framerate-independent: the same motion on 60 Hz and 144 Hz.
 */
export function useJourney() {
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    journey.reduced = reduced

    let raf: (time: number) => void = () => {}

    if (!reduced) {
      lenis = new Lenis({
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.5,
      })
      lenis.on('scroll', ScrollTrigger.update)
      raf = (time: number) => lenis?.raf(time * 1000)
      gsap.ticker.add(raf)
      gsap.ticker.lagSmoothing(0)
    }

    const st = ScrollTrigger.create({
      trigger: trackRef.current!,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        journey.target = self.progress
        if (reduced) journey.eased = self.progress
      },
      onRefresh: (self) => {
        journey.target = self.progress
        if (reduced) journey.eased = self.progress
      },
    })

    return () => {
      st.kill()
      if (!reduced) {
        gsap.ticker.remove(raf)
        lenis?.destroy()
        lenis = null
      }
    }
  }, [])

  /* Keyboard drives the same progression as the wheel. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const step =
        e.key === 'ArrowDown' ? 0.35 : e.key === 'ArrowUp' ? -0.35 : e.key === 'PageDown' ? 1 : e.key === 'PageUp' ? -1 : 0
      if (!step) return
      e.preventDefault()
      const by = step * window.innerHeight
      const l = getLenis()
      if (l) l.scrollTo(window.scrollY + by, { duration: 1.1 })
      else window.scrollBy({ top: by, behavior: 'smooth' })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return { trackRef, heightVh: JOURNEY_VH }
}
