import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../animations/gsap'
import { COLLECTIONS } from '../data/site'

export default function Collections() {
  const rootRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const track = trackRef.current
    if (!root || !track) return

    const mm = gsap.matchMedia()

    /* Desktop — the section pins and the collections travel sideways.
       The 1024px cut matches the `lg:` classes that switch the track to a row. */
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const distance = () => track.scrollWidth - window.innerWidth

      const horizontal = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          pin: true,
          scrub: 0.8,
          start: 'top top',
          end: () => `+=${distance()}`,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      })

      const panels = gsap.utils.toArray<HTMLElement>('[data-panel]', track)
      panels.forEach((panel) => {
        const img = panel.querySelector<HTMLElement>('[data-panel-img]')
        const copy = panel.querySelectorAll<HTMLElement>('[data-panel-copy]')

        if (img) {
          gsap.fromTo(
            img,
            { xPercent: -12, scale: 1.28 },
            {
              xPercent: 12,
              ease: 'none',
              scrollTrigger: {
                trigger: panel,
                containerAnimation: horizontal,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            },
          )
        }

        gsap.fromTo(
          copy,
          { y: 46, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.2,
            ease: 'expo.out',
            stagger: 0.08,
            scrollTrigger: {
              trigger: panel,
              containerAnimation: horizontal,
              start: 'left 78%',
              once: true,
            },
          },
        )
      })
    })

    /* Mobile / reduced motion — stacked, lighter effects. */
    mm.add('(max-width: 1023px), (prefers-reduced-motion: reduce)', () => {
      gsap.set(track, { x: 0 })
      const panels = gsap.utils.toArray<HTMLElement>('[data-panel]', track)
      panels.forEach((panel) => {
        gsap.fromTo(
          panel.querySelectorAll<HTMLElement>('[data-panel-copy]'),
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.1,
            ease: 'expo.out',
            stagger: 0.07,
            scrollTrigger: { trigger: panel, start: 'top 78%', once: true },
          },
        )
        const img = panel.querySelector<HTMLElement>('[data-panel-img]')
        if (img) {
          gsap.fromTo(
            img,
            { yPercent: -8, scale: 1.16 },
            {
              yPercent: 8,
              ease: 'none',
              scrollTrigger: { trigger: panel, start: 'top bottom', end: 'bottom top', scrub: true },
            },
          )
        }
      })
    })

    return () => {
      mm.revert()
      ScrollTrigger.refresh()
    }
  }, [])

  return (
    <section id="collections" ref={rootRef} className="relative bg-ink lg:h-[100svh]">
      <div className="edge flex items-baseline gap-4 pb-8 pt-16 lg:absolute lg:inset-x-0 lg:top-0 lg:z-20 lg:pt-10">
        <span className="eyebrow">(02)</span>
        <span className="h-px flex-1 bg-line" />
        <span className="eyebrow">Collections 25/26</span>
      </div>

      <div
        ref={trackRef}
        className="flex flex-col gap-16 px-5 pb-16 lg:h-full lg:w-max lg:flex-row lg:items-center lg:gap-0 lg:px-0 lg:pb-0 lg:will-change-transform"
      >
        {/* Lead-in card, desktop only */}
        <div className="hidden shrink-0 items-center pl-[6vw] pr-[8vw] lg:flex lg:h-full">
          <div className="max-w-[26ch]">
            <p className="display text-[4.4vw] leading-[0.86] text-bone">
              Les pièces
              <br />
              de la saison
            </p>
            <p className="mt-8 text-sm leading-relaxed text-ash">
              Trois kits, trois histoires. Faites défiler pour parcourir la sélection.
            </p>
            <div className="mt-10 flex items-center gap-3 text-ash-dim">
              <span className="h-px w-16 bg-current" />
              <span className="text-[0.65rem] uppercase tracking-[0.2em]">Scroll</span>
            </div>
          </div>
        </div>

        {COLLECTIONS.map((c) => (
          <article
            key={c.index}
            data-panel
            data-cursor="view"
            data-cursor-label="Voir"
            className="group relative shrink-0 overflow-hidden lg:mr-[4vw] lg:h-[74vh] lg:w-[64vw]"
          >
            <div className="relative h-[68vh] overflow-hidden sm:h-[78vh] lg:h-full">
              <img
                data-panel-img
                src={c.image}
                alt={`Maillot ${c.club}`}
                loading="lazy"
                decoding="async"
                className="size-full object-cover will-change-transform"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent" />
              <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-ink/55 to-transparent" />
              <div className="grain absolute inset-0" />

              <div className="absolute inset-0 flex flex-col justify-between p-6 md:p-10">
                <div className="flex items-start justify-between">
                  <span
                    data-panel-copy
                    className="display text-[14vw] leading-none text-bone/90 lg:text-[7vw]"
                  >
                    {c.index}
                  </span>
                  <span
                    data-panel-copy
                    className="mt-2 text-[0.65rem] uppercase tracking-[0.2em] text-bone/70"
                  >
                    {c.season}
                  </span>
                </div>

                <div>
                  <p
                    data-panel-copy
                    className="eyebrow"
                    style={{ color: c.accent }}
                  >
                    {c.category}
                  </p>
                  <h3
                    data-panel-copy
                    className="display mt-3 text-[13vw] leading-[0.85] text-bone lg:text-[5.6vw]"
                  >
                    {c.title}
                  </h3>
                  <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                    <p
                      data-panel-copy
                      className="max-w-[42ch] text-[0.85rem] leading-relaxed text-bone/65"
                    >
                      {c.description}
                    </p>
                    <p
                      data-panel-copy
                      className="shrink-0 text-[0.68rem] uppercase tracking-[0.18em] text-bone/50"
                    >
                      {c.club}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </article>
        ))}

        {/* Tail card */}
        <div className="flex shrink-0 items-center lg:h-full lg:pl-[2vw] lg:pr-[10vw]">
          <a
            href="#contact"
            data-cursor="link"
            className="group inline-flex flex-col gap-4"
          >
            <span className="display text-[9vw] leading-[0.86] text-bone lg:text-[4vw]">
              Voir tout
              <br />
              le stock
            </span>
            <span className="h-px w-0 bg-bone transition-[width] duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-full" />
          </a>
        </div>
      </div>
    </section>
  )
}
