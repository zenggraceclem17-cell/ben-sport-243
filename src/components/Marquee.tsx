import { useEffect, useRef } from 'react'
import { gsap } from '../animations/gsap'

/** Endless horizontal strip whose speed is nudged by the scroll direction. */
export default function Marquee({
  items,
  className = '',
  speed = 28,
}: {
  items: string[]
  className?: string
  speed?: number
}) {
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const tween = gsap.to(track, {
      xPercent: -50,
      duration: speed,
      ease: 'none',
      repeat: -1,
    })

    let last = window.scrollY
    const onScroll = () => {
      const delta = window.scrollY - last
      last = window.scrollY
      tween.timeScale(gsap.utils.clamp(0.4, 4, 1 + Math.abs(delta) * 0.06))
      gsap.to(tween, { timeScale: 1, duration: 1.2, overwrite: true, ease: 'power2.out' })
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', onScroll)
      tween.kill()
    }
  }, [speed])

  const row = [...items, ...items]

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div ref={trackRef} className="flex w-max will-change-transform">
        {row.map((item, i) => (
          <span key={i} className="flex shrink-0 items-center">
            <span className="display px-6 text-[7vw] leading-none text-bone/90 md:px-10 md:text-[5vw]">
              {item}
            </span>
            <span className="size-1.5 rounded-full bg-drc-yellow" />
          </span>
        ))}
      </div>
    </div>
  )
}
