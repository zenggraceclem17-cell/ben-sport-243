import { useEffect, useRef } from 'react'
import { gsap } from '../animations/gsap'
import { useIsCoarse, useReducedMotion } from '../hooks/useMediaQuery'

/**
 * Two-part cursor: a small solid dot that tracks instantly and a large ring
 * that trails behind. Elements with [data-cursor] change its state.
 */
export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const coarse = useIsCoarse()
  const reduced = useReducedMotion()

  useEffect(() => {
    if (coarse || reduced) return
    const dot = dotRef.current
    const ring = ringRef.current
    const label = labelRef.current
    if (!dot || !ring || !label) return

    document.documentElement.classList.add('has-cursor')

    const xTo = gsap.quickTo(ring, 'x', { duration: 0.55, ease: 'power3.out' })
    const yTo = gsap.quickTo(ring, 'y', { duration: 0.55, ease: 'power3.out' })
    const dxTo = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power2.out' })
    const dyTo = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power2.out' })

    let visible = false
    const onMove = (e: PointerEvent) => {
      if (!visible) {
        visible = true
        gsap.to([dot, ring], { autoAlpha: 1, duration: 0.4 })
      }
      xTo(e.clientX)
      yTo(e.clientY)
      dxTo(e.clientX)
      dyTo(e.clientY)
    }

    const onLeave = () => {
      visible = false
      gsap.to([dot, ring], { autoAlpha: 0, duration: 0.3 })
    }

    const onOver = (e: PointerEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor]')
      const mode = target?.dataset.cursor
      const text = target?.dataset.cursorLabel ?? ''
      label.textContent = text
      gsap.to(ring, {
        scale: mode === 'view' ? 3.2 : mode === 'link' ? 1.9 : 1,
        borderColor: mode ? 'rgba(242,240,236,0.9)' : 'rgba(242,240,236,0.4)',
        backgroundColor: mode === 'view' ? 'rgba(242,240,236,0.08)' : 'transparent',
        duration: 0.5,
        ease: 'expo.out',
      })
      gsap.to(dot, { scale: mode ? 0 : 1, duration: 0.4, ease: 'expo.out' })
      gsap.to(label, { autoAlpha: text ? 1 : 0, duration: 0.35 })
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerover', onOver, { passive: true })
    document.addEventListener('pointerleave', onLeave)

    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerover', onOver)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [coarse, reduced])

  if (coarse || reduced) return null

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[200] hidden md:block">
      <div
        ref={ringRef}
        className="invisible absolute -left-5 -top-5 flex size-10 items-center justify-center rounded-full border border-bone/40 will-change-transform"
      >
        <span
          ref={labelRef}
          className="invisible text-[3.2px] font-medium uppercase tracking-[0.18em] text-bone"
        />
      </div>
      <div
        ref={dotRef}
        className="invisible absolute -left-[3px] -top-[3px] size-[6px] rounded-full bg-bone will-change-transform"
      />
    </div>
  )
}
