import { useEffect, useRef, useState } from 'react'
import { gsap } from '../animations/gsap'
import { PREFERS_REDUCED } from '../animations/reveal'
import { SERVICES } from '../data/site'
import { useIsCoarse } from '../hooks/useMediaQuery'
import RevealText from '../components/RevealText'

export default function Services() {
  const rootRef = useRef<HTMLElement>(null)
  const floatRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<number | null>(null)
  const coarse = useIsCoarse()

  /* Row entrance */
  useEffect(() => {
    const root = rootRef.current
    if (!root || PREFERS_REDUCED()) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-row]').forEach((row) => {
        gsap.fromTo(
          row.querySelectorAll('[data-row-part]'),
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.3,
            ease: 'expo.out',
            stagger: 0.06,
            scrollTrigger: { trigger: row, start: 'top 88%', once: true },
          },
        )
        gsap.fromTo(
          row.querySelector('[data-row-rule]'),
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.5,
            ease: 'expo.out',
            scrollTrigger: { trigger: row, start: 'top 90%', once: true },
          },
        )
      })
    }, root)
    return () => ctx.revert()
  }, [])

  /* Image that follows the pointer across the list */
  useEffect(() => {
    const el = floatRef.current
    const root = rootRef.current
    if (!el || !root || coarse || PREFERS_REDUCED()) return

    const xTo = gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3.out' })

    const onMove = (e: PointerEvent) => {
      const r = root.getBoundingClientRect()
      xTo(e.clientX - r.left)
      yTo(e.clientY - r.top)
    }
    root.addEventListener('pointermove', onMove)
    return () => root.removeEventListener('pointermove', onMove)
  }, [coarse])

  useEffect(() => {
    const el = floatRef.current
    if (!el || coarse || PREFERS_REDUCED()) return
    gsap.to(el, {
      autoAlpha: active === null ? 0 : 1,
      scale: active === null ? 0.86 : 1,
      duration: 0.8,
      ease: 'expo.out',
    })
  }, [active, coarse])

  return (
    <section
      id="services"
      ref={rootRef}
      className="relative bg-ink pb-[8vh] pt-[14vh] md:pb-[10vh] md:pt-[20vh]"
    >
      <div className="relative z-10 edge">
        <div className="flex items-baseline gap-4">
          <span className="eyebrow">(05)</span>
          <span className="h-px flex-1 bg-line" />
          <span className="eyebrow">Ce que nous faisons</span>
        </div>

        <RevealText
          as="h2"
          text={`Services`}
          className="display mt-12 text-[16vw] text-bone md:mt-20 md:text-[8vw]"
        />

        <ul className="relative z-10 mt-14 md:mt-24">
          {SERVICES.map((s, i) => (
            <li
              key={s.index}
              data-row
              onPointerEnter={() => !coarse && setActive(i)}
              onPointerLeave={() => !coarse && setActive(null)}
            >
              <span data-row-rule className="block h-px origin-left bg-line" />
              <a
                href="#contact"
                data-cursor="link"
                className="group grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-3 py-7 transition-colors duration-700 md:grid-cols-[7rem_1fr_auto] md:gap-x-8 md:py-10"
              >
                <span
                  data-row-part
                  className="text-[0.7rem] font-medium uppercase tracking-[0.2em] text-ash-dim transition-colors duration-500 group-hover:text-drc-yellow"
                >
                  {s.index}
                </span>

                <span
                  data-row-part
                  className="display text-[8.5vw] leading-[0.9] text-bone transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] md:text-[4.2vw] md:group-hover:translate-x-6"
                >
                  {s.title}
                </span>

                <span
                  data-row-part
                  className="col-span-2 max-w-[46ch] text-[0.82rem] leading-relaxed text-ash md:col-span-1 md:max-w-[32ch] md:text-right md:text-[0.8rem]"
                >
                  {s.detail}
                </span>
              </a>
            </li>
          ))}
          <li>
            <span className="block h-px bg-line" />
          </li>
        </ul>
      </div>

      {/* Preview that follows the pointer across the list.
          GSAP writes x/y on the outer node, so the offsets that centre the
          frame on the pointer live on the inner one. */}
      <div
        ref={floatRef}
        aria-hidden
        className="pointer-events-none invisible absolute left-0 top-0 z-0 hidden md:block"
      >
        <div className="relative -ml-[8rem] -mt-[11rem] h-[22rem] w-[16rem] overflow-hidden">
          {SERVICES.map((s, i) => (
            <img
              key={s.index}
              src={s.image}
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute inset-0 size-full object-cover transition-opacity duration-700"
              style={{ opacity: active === i ? 1 : 0 }}
            />
          ))}
          <div className="absolute inset-0 bg-ink/25" />
        </div>
      </div>
    </section>
  )
}
