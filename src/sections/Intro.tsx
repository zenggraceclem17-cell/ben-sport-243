import { useEffect, useRef } from 'react'
import { gsap } from '../animations/gsap'
import { PREFERS_REDUCED } from '../animations/reveal'
import RevealText from '../components/RevealText'
import Marquee from '../components/Marquee'

const STATS = [
  { value: '2022', label: 'Première pièce vendue' },
  { value: '+3 400', label: 'Maillots livrés' },
  { value: '24 h', label: 'Livraison Kinshasa' },
  { value: '100 %', label: 'Pièces vérifiées' },
]

export default function Intro() {
  const rootRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root || PREFERS_REDUCED()) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-stat]',
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.3,
          ease: 'expo.out',
          stagger: 0.09,
          scrollTrigger: { trigger: '[data-stats]', start: 'top 85%', once: true },
        },
      )
      gsap.fromTo(
        '[data-rule]',
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.8,
          ease: 'expo.out',
          scrollTrigger: { trigger: '[data-rule]', start: 'top 92%', once: true },
        },
      )
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="atelier"
      ref={rootRef}
      className="relative z-10 bg-ink py-[16vh] md:py-[22vh]"
    >
      <div className="edge">
        <div className="flex items-baseline gap-4">
          <span className="eyebrow">(01)</span>
          <span data-rule className="h-px flex-1 origin-left bg-line" />
          <span className="eyebrow">Manifeste</span>
        </div>

        <RevealText
          as="h2"
          text={`Un maillot n’est pas\nun vêtement.\nC’est une identité.`}
          className="display mt-14 text-[11.5vw] text-bone md:mt-24 md:text-[7.6vw]"
          stagger={0.12}
        />

        <div className="mt-16 grid gap-10 md:mt-28 md:grid-cols-12">
          <div className="md:col-span-5 md:col-start-7">
            <RevealText
              as="p"
              text={`Depuis Kinshasa, ben_sport 243 sélectionne les kits qui comptent :\nversions joueur, séries limitées, rétros introuvables.\nChaque pièce est contrôlée, floquée en atelier,\npuis livrée comme elle le mérite.`}
              className="text-[0.95rem] leading-[1.75] text-ash md:text-[1.05rem]"
              stagger={0.07}
            />
          </div>
        </div>

        <div data-stats className="mt-20 grid grid-cols-2 gap-x-6 gap-y-12 md:mt-32 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} data-stat className="opacity-0">
              <p className="display text-[9vw] text-bone md:text-[3.4vw]">{s.value}</p>
              <p className="mt-3 text-[0.7rem] uppercase tracking-[0.16em] text-ash-dim">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      <Marquee
        items={['Authentic', 'Player issue', 'Retro', 'Flocage', 'Édition limitée']}
        className="mt-24 border-y border-line py-6 md:mt-36 md:py-8"
      />
    </section>
  )
}
