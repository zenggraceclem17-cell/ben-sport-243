import { useEffect, useRef } from 'react'
import { gsap } from '../animations/gsap'
import { PREFERS_REDUCED } from '../animations/reveal'
import { SERVICES } from '../data/site'
import RevealText from '../components/RevealText'

/** The journey lands here: a quiet, legible index of what the shop does. */
export default function Services() {
  const rootRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root || PREFERS_REDUCED()) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-row]').forEach((row) => {
        gsap.fromTo(
          row.querySelectorAll('[data-row-part]'),
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.2,
            ease: 'expo.out',
            stagger: 0.05,
            scrollTrigger: { trigger: row, start: 'top 88%', once: true },
          },
        )
        gsap.fromTo(
          row.querySelector('[data-row-rule]'),
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.4,
            ease: 'expo.out',
            scrollTrigger: { trigger: row, start: 'top 90%', once: true },
          },
        )
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="services" ref={rootRef} className="relative z-10 bg-ink pb-[10vh] pt-[16vh]">
      <div className="edge">
        <div className="flex items-baseline gap-5">
          <span className="eyebrow">06</span>
          <span className="h-px flex-1 bg-line" />
          <span className="eyebrow">Ce que nous faisons</span>
        </div>

        <RevealText
          as="h2"
          text={`Services`}
          className="display-xl mt-10 text-[13vw] text-bone md:mt-14 md:text-[5.4vw]"
        />

        <ul className="mt-12 md:mt-20">
          {SERVICES.map((s) => (
            <li key={s.index} data-row>
              <span data-row-rule className="block h-px origin-left bg-line" />
              <a
                href="#contact"
                data-cursor="link"
                className="group grid grid-cols-[2.5rem_1fr] items-baseline gap-x-4 gap-y-2 py-7 md:grid-cols-[4rem_1fr_auto] md:gap-x-10 md:py-9"
              >
                <span
                  data-row-part
                  className="text-[0.7rem] tracking-[0.18em] text-ash-dim transition-colors duration-500 group-hover:text-drc-yellow"
                >
                  {s.index}
                </span>
                <span
                  data-row-part
                  className="display text-[6.5vw] text-bone transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] md:text-[2.6vw] md:group-hover:translate-x-4"
                >
                  {s.title}
                </span>
                <span
                  data-row-part
                  className="body-s col-span-2 max-w-[44ch] md:col-span-1 md:max-w-[30ch] md:text-right"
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
    </section>
  )
}
