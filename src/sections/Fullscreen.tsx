import { useEffect, useRef } from 'react'
import { gsap } from '../animations/gsap'
import { PREFERS_REDUCED } from '../animations/reveal'

/** Pinned full-bleed video with cinematic type layered over it. */
export default function Fullscreen() {
  const rootRef = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const ctx = gsap.context(() => {
      if (PREFERS_REDUCED()) {
        gsap.set('[data-fs-line] > span, [data-fs-fade]', { yPercent: 0, opacity: 1 })
        return
      }

      gsap.fromTo(
        '[data-fs-media]',
        { scale: 1.3, clipPath: 'inset(12% 6% 12% 6%)' },
        {
          scale: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top bottom', end: 'top top', scrub: true },
        },
      )

      gsap.fromTo(
        '[data-fs-line] > span',
        { yPercent: 115, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.7,
          ease: 'expo.out',
          stagger: 0.13,
          scrollTrigger: { trigger: root, start: 'top 55%', once: true },
        },
      )

      gsap.fromTo(
        '[data-fs-fade]',
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.4,
          ease: 'expo.out',
          stagger: 0.1,
          scrollTrigger: { trigger: root, start: 'top 45%', once: true },
        },
      )

      gsap.to('[data-fs-inner]', {
        yPercent: -12,
        ease: 'none',
        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
      })
    }, root)

    return () => ctx.revert()
  }, [])

  /* Only play while on screen */
  useEffect(() => {
    const v = videoRef.current
    const root = rootRef.current
    if (!v || !root) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) void v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.15 },
    )
    io.observe(root)
    return () => io.disconnect()
  }, [])

  return (
    <section
      ref={rootRef}
      className="relative h-[100svh] min-h-[560px] w-full overflow-hidden bg-ink"
    >
      <div data-fs-media className="absolute inset-0 will-change-transform">
        <img
          src="/media/jersey-paris.jpg"
          alt=""
          aria-hidden
          loading="lazy"
          className="absolute inset-0 size-full scale-110 object-cover opacity-40"
        />
        <video
          ref={videoRef}
          src="/media/reel.mp4"
          muted
          loop
          playsInline
          preload="metadata"
          poster="/media/jersey-paris.jpg"
          aria-hidden
          className="relative size-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-ink/45" />
        <div className="vignette grain absolute inset-0" />
      </div>

      <div
        data-fs-inner
        className="relative flex h-full flex-col justify-center edge will-change-transform"
      >
        <p data-fs-fade className="eyebrow opacity-0">
          (04) — Le terrain
        </p>

        <h2 className="display-tight mt-8 text-bone">
          <span data-fs-line className="mask-y">
            <span className="block text-[15vw] leading-[0.82] md:text-[9.5vw]">Porte</span>
          </span>
          <span data-fs-line className="mask-y">
            <span className="block text-[15vw] leading-[0.82] md:text-[9.5vw]">
              tes <span className="font-serif font-normal italic tracking-tight">couleurs</span>
            </span>
          </span>
        </h2>

        <div className="mt-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <p
            data-fs-fade
            className="max-w-[38ch] text-sm leading-relaxed text-bone/70 opacity-0 md:text-base"
          >
            Du stade des Martyrs aux rues de Gombe : le maillot que tu portes raconte d’où tu viens.
          </p>
          <a
            data-fs-fade
            href="#services"
            data-cursor="link"
            className="group inline-flex items-center gap-4 self-start text-[0.68rem] font-medium uppercase tracking-[0.2em] text-bone opacity-0 md:self-auto"
          >
            <span className="h-px w-10 bg-bone transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-20" />
            Nos services
          </a>
        </div>
      </div>
    </section>
  )
}
