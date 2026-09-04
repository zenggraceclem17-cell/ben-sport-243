import { gsap, ScrollTrigger, splitLines } from './gsap'

export const PREFERS_REDUCED = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Reveals stacked text lines from below their mask as the element enters view. */
export function revealLines(
  el: HTMLElement,
  opts: { start?: string; stagger?: number; delay?: number; trigger?: HTMLElement } = {},
) {
  const inners = splitLines(el)
  if (PREFERS_REDUCED()) {
    gsap.set(inners, { yPercent: 0, opacity: 1 })
    return () => {}
  }
  gsap.set(inners, { yPercent: 118, opacity: 0 })
  const tween = gsap.to(inners, {
    yPercent: 0,
    opacity: 1,
    duration: 1.5,
    ease: 'expo.out',
    stagger: opts.stagger ?? 0.1,
    delay: opts.delay ?? 0,
    scrollTrigger: {
      trigger: opts.trigger ?? el,
      start: opts.start ?? 'top 82%',
      once: true,
    },
  })
  return () => {
    tween.scrollTrigger?.kill()
    tween.kill()
  }
}

/** Fades + lifts any element on enter. */
export function revealFade(
  el: Element,
  opts: { y?: number; delay?: number; start?: string; duration?: number } = {},
) {
  if (PREFERS_REDUCED()) {
    gsap.set(el, { opacity: 1, y: 0 })
    return () => {}
  }
  const tween = gsap.fromTo(
    el,
    { opacity: 0, y: opts.y ?? 28 },
    {
      opacity: 1,
      y: 0,
      duration: opts.duration ?? 1.4,
      ease: 'expo.out',
      delay: opts.delay ?? 0,
      scrollTrigger: { trigger: el, start: opts.start ?? 'top 88%', once: true },
    },
  )
  return () => {
    tween.scrollTrigger?.kill()
    tween.kill()
  }
}

export { ScrollTrigger, gsap }
