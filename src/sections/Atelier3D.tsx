import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { gsap } from '../animations/gsap'
import { PREFERS_REDUCED } from '../animations/reveal'
import RevealText from '../components/RevealText'
import { useIsMobile, useReducedMotion } from '../hooks/useMediaQuery'

const FabricScene = lazy(() => import('../components/three/FabricScene'))

const TEXTURE = '/media/jersey-uruguay.jpg'

export default function Atelier3D() {
  const rootRef = useRef<HTMLElement>(null)
  const [inView, setInView] = useState(false)
  const [glLost, setGlLost] = useState(false)
  const mobile = useIsMobile()
  const reduced = useReducedMotion()
  const use3D = !mobile && !reduced && !glLost

  /* Mount the WebGL canvas only while the section is near the viewport. */
  useEffect(() => {
    const root = rootRef.current
    if (!root || !use3D) return
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '35% 0px 35% 0px' },
    )
    io.observe(root)
    return () => io.disconnect()
  }, [use3D])

  useEffect(() => {
    const root = rootRef.current
    if (!root || PREFERS_REDUCED()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-3d-stage]',
        { opacity: 0, scale: 0.92 },
        {
          opacity: 1,
          scale: 1,
          duration: 2,
          ease: 'expo.out',
          scrollTrigger: { trigger: root, start: 'top 75%', once: true },
        },
      )
      gsap.to('[data-3d-glow]', {
        yPercent: -18,
        ease: 'none',
        scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={rootRef}
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-ink py-24"
    >
      {/* Depth: a soft light source behind the cloth */}
      <div
        data-3d-glow
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 size-[85vw] max-w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40 blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(43,92,255,0.42) 0%, rgba(11,73,206,0.16) 45%, transparent 70%)',
        }}
      />

      <div data-3d-stage className="absolute inset-0">
        {use3D && inView ? (
          <Suspense fallback={null}>
            <FabricScene src={TEXTURE} onContextLost={() => setGlLost(true)} />
          </Suspense>
        ) : (
          <div className="flex size-full items-center justify-center">
            <img
              src={TEXTURE}
              alt="Maillot Uruguay édition spéciale"
              loading="lazy"
              decoding="async"
              className="h-[62vh] w-auto object-contain opacity-90 shadow-[0_40px_120px_rgba(0,0,0,0.6)]"
            />
          </div>
        )}
      </div>

      <div className="pointer-events-none relative z-10 w-full edge">
        <div className="flex items-baseline gap-4">
          <span className="eyebrow">(03)</span>
          <span className="h-px flex-1 bg-line" />
          <span className="eyebrow">Matière</span>
        </div>

        <div className="mt-[28vh] grid gap-10 md:mt-[34vh] md:grid-cols-12">
          <RevealText
            as="h2"
            text={`La matière\navant tout`}
            className="display col-span-full text-[13vw] text-bone md:col-span-6 md:text-[6.4vw]"
            stagger={0.12}
          />
          <RevealText
            as="p"
            text={`Mailles techniques, thermocollage,\ncols tricotés, patchs officiels.\nPassez la souris sur le tissu.`}
            className="col-span-full self-end text-[0.9rem] leading-[1.8] text-ash md:col-span-4 md:col-start-9"
            stagger={0.07}
          />
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
    </section>
  )
}
