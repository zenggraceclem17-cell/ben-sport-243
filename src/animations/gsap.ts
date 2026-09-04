import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

gsap.defaults({ ease: 'expo.out', duration: 1.2 })

export { gsap, ScrollTrigger }

/** Splits an element's text into word spans wrapped in overflow-hidden line masks. */
export function splitLines(el: HTMLElement): HTMLElement[] {
  const raw = el.dataset.text ?? el.textContent ?? ''
  el.dataset.text = raw
  const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean)
  el.textContent = ''
  return lines.map((line) => {
    const mask = document.createElement('span')
    mask.className = 'line-mask'
    const inner = document.createElement('span')
    inner.className = 'line-inner'
    inner.textContent = line
    mask.appendChild(inner)
    el.appendChild(mask)
    return inner
  })
}
