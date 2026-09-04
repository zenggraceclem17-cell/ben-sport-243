import { useEffect, useRef, useState } from 'react'
import { gsap } from '../animations/gsap'
import Wordmark from './Wordmark'

/** Cinematic counter + curtain wipe. Calls onDone once the curtain has cleared. */
export default function Preloader({ onDone }: { onDone: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)
  const markRef = useRef<HTMLDivElement>(null)
  const [count, setCount] = useState(0)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.body.style.overflow = 'hidden'

    const finish = () => {
      document.body.style.overflow = ''
      setGone(true)
      onDone()
    }

    if (reduced) {
      const t = window.setTimeout(finish, 200)
      return () => window.clearTimeout(t)
    }

    const counter = { v: 0 }
    const tl = gsap.timeline()

    tl.fromTo(
      markRef.current,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 1, ease: 'expo.out' },
    )
      .to(
        counter,
        {
          v: 100,
          duration: 2.1,
          ease: 'power2.inOut',
          onUpdate: () => setCount(Math.round(counter.v)),
        },
        0.1,
      )
      .fromTo(barRef.current, { scaleX: 0 }, { scaleX: 1, duration: 2.1, ease: 'power2.inOut' }, 0.1)
      .to([markRef.current, barRef.current?.parentElement ?? null], {
        opacity: 0,
        y: -14,
        duration: 0.7,
        ease: 'expo.inOut',
      })
      .to(
        rootRef.current,
        {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 1.25,
          ease: 'expo.inOut',
          onComplete: finish,
        },
        '-=0.25',
      )

    return () => {
      tl.kill()
      document.body.style.overflow = ''
    }
  }, [onDone])

  if (gone) return null

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[300] flex flex-col justify-between bg-ink px-6 py-8 md:px-12 md:py-12"
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
    >
      <div ref={markRef} className="flex items-start justify-between">
        <Wordmark className="text-xl md:text-2xl" />
        <span className="eyebrow hidden md:block">Kinshasa · RDC</span>
      </div>

      <div className="flex items-end justify-between gap-8">
        <div className="flex-1">
          <div className="h-px w-full bg-line">
            <span ref={barRef} className="block h-px origin-left bg-bone" />
          </div>
        </div>
        <span className="display text-[16vw] leading-[0.8] md:text-[9vw]">
          {String(count).padStart(3, '0')}
        </span>
      </div>
    </div>
  )
}
