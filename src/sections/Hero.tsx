import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../animations/gsap'
import { PREFERS_REDUCED } from '../animations/reveal'
import Magnetic from '../components/Magnetic'

export default function Hero({ ready }: { ready: boolean }) {
  const rootRef = useRef<HTMLElement>(null)
  const mediaRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)

  /* Entrance */
  useEffect(() => {
    if (!ready) return
    const root = rootRef.current
    if (!root) return

    const ctx = gsap.context(() => {
      if (PREFERS_REDUCED()) {
        gsap.set('[data-hero-line] > span, [data-hero-fade]', { yPercent: 0, opacity: 1 })
        gsap.set(mediaRef.current, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1 })
        return
      }

      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })

      tl.fromTo(
        mediaRef.current,
        { clipPath: 'inset(28% 14% 28% 14%)', scale: 1.35 },
        { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 2.4 },
        0,
      )
        .fromTo(
          '[data-hero-line] > span',
          { yPercent: 112, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 1.8, stagger: 0.12 },
          0.45,
        )
        .fromTo(
          '[data-hero-fade]',
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 1.4, stagger: 0.1 },
          1.1,
        )
    }, root)

    return () => ctx.revert()
  }, [ready])

  /* Scroll response — the frame recedes, the type lifts away */
  useEffect(() => {
    const root = rootRef.current
    if (!root || PREFERS_REDUCED()) return

    const ctx = gsap.context(() => {
      gsap.to(mediaRef.current, {
        scale: 1.18,
        yPercent: 8,
        ease: 'none',
        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
      })
      gsap.to(titleRef.current, {
        yPercent: -32,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: root, start: 'top top', end: '75% top', scrub: true },
      })
    }, root)

    return () => {
      ctx.revert()
      ScrollTrigger.refresh()
    }
  }, [])

  /* Autoplay guard for browsers that block it */
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    const play = () => void v.play().catch(() => {})
    play()
    document.addEventListener('pointerdown', play, { once: true })
    return () => document.removeEventListener('pointerdown', play)
  }, [])

  return (
    <section
      id="top"
      ref={rootRef}
      className="relative h-[100svh] min-h-[600px] w-full overflow-hidden bg-ink"
    >
      <div ref={mediaRef} className="absolute inset-0 will-change-transform">
        {/* Still frame behind the video: covers slow connections and codec fallbacks */}
        <img
          src="/media/jersey-uruguay.jpg"
          alt=""
          aria-hidden
          fetchPriority="high"
          className="absolute inset-0 size-full scale-110 object-cover opacity-45 blur-[2px]"
        />
        <video
          ref={videoRef}
          src="/media/reel.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/media/jersey-uruguay.jpg"
          aria-hidden
          className="relative size-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/25 to-ink" />
        <div className="vignette grain absolute inset-0" />
      </div>

      <div className="relative flex h-full flex-col justify-between pb-8 pt-28 edge md:pb-12">
        <div data-hero-fade className="flex items-start justify-between opacity-0">
          <p className="eyebrow max-w-[14ch] leading-relaxed">
            Football
            <br />
            Jersey Store
          </p>
          <p className="eyebrow hidden text-right leading-relaxed md:block">
            Kinshasa · RDC
            <br />
            Depuis 2022
          </p>
        </div>

        <div ref={titleRef} className="will-change-transform">
          <h1 className="display-tight brandcase text-bone">
            <span data-hero-line className="mask-y">
              <span className="block text-[14.5vw] leading-[0.82] md:text-[15.5vw]">ben_sport</span>
            </span>
            <span data-hero-line className="mask-y mt-[0.04em]">
              <span className="block text-[14.5vw] leading-[0.82] md:text-[15.5vw]">
                <span className="text-drc-blue">2</span>
                <span className="text-drc-yellow">4</span>
                <span className="text-drc-red">3</span>
                <span className="ml-[0.12em] font-serif text-[0.36em] font-normal italic tracking-normal text-ash lowercase">
                  maillots
                </span>
              </span>
            </span>
          </h1>
        </div>

        <div className="flex items-end justify-between gap-6">
          <p
            data-hero-fade
            className="max-w-[34ch] text-sm leading-relaxed text-ash opacity-0 md:text-base"
          >
            Maillots authentiques, éditions rares et flocage sur mesure. Sélectionnés pièce par
            pièce, livrés partout en RDC.
          </p>

          <div data-hero-fade className="shrink-0 opacity-0">
            <Magnetic strength={0.3}>
              <a
                href="#collections"
                data-cursor="view"
                data-cursor-label="Voir"
                className="group flex items-center gap-4 text-[0.68rem] font-medium uppercase tracking-[0.2em] text-bone"
              >
                <span className="hidden sm:inline">Découvrir</span>
                <span className="relative flex size-12 items-center justify-center rounded-full border border-bone/30 transition-colors duration-500 group-hover:border-bone md:size-14">
                  <span className="block h-4 w-px bg-bone transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-1" />
                  <span className="absolute bottom-[15px] block size-2 rotate-45 border-b border-r border-bone transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-1 md:bottom-[17px]" />
                </span>
              </a>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  )
}
