import { useEffect, useRef } from 'react'
import { gsap } from '../animations/gsap'
import { PREFERS_REDUCED } from '../animations/reveal'
import { SOCIALS } from '../data/site'
import RevealText from '../components/RevealText'
import Magnetic from '../components/Magnetic'
import { getLenis } from '../hooks/useSmoothScroll'

export default function Footer() {
  const rootRef = useRef<HTMLElement>(null)
  const year = new Date().getFullYear()

  useEffect(() => {
    const root = rootRef.current
    if (!root || PREFERS_REDUCED()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-foot-mark] > span',
        { yPercent: 108, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.8,
          ease: 'expo.out',
          scrollTrigger: { trigger: '[data-foot-mark]', start: 'top 92%', once: true },
        },
      )
      gsap.fromTo(
        '[data-foot-item]',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.2,
          ease: 'expo.out',
          stagger: 0.06,
          scrollTrigger: { trigger: root, start: 'top 70%', once: true },
        },
      )
    }, root)
    return () => ctx.revert()
  }, [])

  const toTop = (e: React.MouseEvent) => {
    e.preventDefault()
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(0, { duration: 1.8 })
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer
      id="contact"
      ref={rootRef}
      className="relative overflow-hidden bg-ink pt-[6vh]"
    >
      <div className="edge">
        <div className="grid gap-14 pt-14 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <p className="eyebrow">(06) — Contact</p>
            <RevealText
              as="p"
              text={`Une pièce\nen tête ?\nÉcrivez-nous.`}
              className="display mt-6 text-[11vw] text-bone md:text-[3.2vw]"
              stagger={0.1}
            />
            <div className="mt-8">
              <Magnetic strength={0.25}>
                <a
                  data-foot-item
                  href="https://wa.me/243000000000"
                  target="_blank"
                  rel="noreferrer noopener"
                  data-cursor="link"
                  className="group inline-flex items-center gap-4 border-b border-bone/30 pb-2 text-lg text-bone transition-colors duration-500 hover:border-bone md:text-2xl"
                >
                  contact@bensport243.cd
                  <span className="inline-block transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-2">
                    ↗
                  </span>
                </a>
              </Magnetic>
            </div>
          </div>

          <div className="md:col-span-3 md:col-start-8">
            <p className="eyebrow">Réseaux</p>
            <ul className="mt-6 space-y-3">
              {SOCIALS.map((s) => (
                <li key={s.label} data-foot-item>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    data-cursor="link"
                    className="group inline-flex items-center gap-3 text-sm text-ash transition-colors duration-500 hover:text-bone"
                  >
                    <span className="h-px w-0 bg-bone transition-[width] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-6" />
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="eyebrow">Atelier</p>
            <address
              data-foot-item
              className="mt-6 text-sm not-italic leading-relaxed text-ash"
            >
              Kinshasa
              <br />
              République Démocratique
              <br />
              du Congo
              <br />
              <span className="text-ash-dim">Lun — Sam · 09:00 — 19:00</span>
            </address>
          </div>
        </div>

        {/* Oversized wordmark — SVG so it spans the full width at any viewport */}
        <div data-foot-mark className="mask-y mt-[14vh] md:mt-[10vh]">
          <span className="block will-change-transform">
            <svg
              viewBox="0 0 1000 168"
              role="img"
              aria-label="ben_sport 243"
              className="w-full"
            >
              <text
                x="500"
                y="132"
                textAnchor="middle"
                textLength="990"
                lengthAdjust="spacingAndGlyphs"
                fontFamily="Archivo, sans-serif"
                fontWeight="900"
                fontSize="160"
                fill="currentColor"
                className="text-bone"
              >
                ben_sport
                <tspan className="fill-drc-blue">2</tspan>
                <tspan className="fill-drc-yellow">4</tspan>
                <tspan className="fill-drc-red">3</tspan>
              </text>
            </svg>
          </span>
        </div>

        <div className="flex flex-col gap-4 border-t border-line py-7 text-[0.68rem] uppercase tracking-[0.16em] text-ash-dim md:flex-row md:items-center md:justify-between">
          <span data-foot-item>© {year} ben_sport 243 — Tous droits réservés</span>
          <span data-foot-item className="md:order-2">
            Depuis 2022 · Kinshasa
          </span>
          <a
            data-foot-item
            href="#top"
            onClick={toTop}
            data-cursor="link"
            className="group inline-flex items-center gap-2 text-bone md:order-3"
          >
            Retour en haut
            <span className="inline-block transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1">
              ↑
            </span>
          </a>
        </div>
      </div>
    </footer>
  )
}
