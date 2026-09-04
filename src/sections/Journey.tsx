import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../animations/gsap'
import { PREFERS_REDUCED } from '../animations/reveal'
import { CHAPTERS } from '../data/site'
import { useIsMobile, useReducedMotion } from '../hooks/useMediaQuery'

const FabricScene = lazy(() => import('../components/three/FabricScene'))

/**
 * The journey: one sticky viewport-sized stage that the whole page scrolls
 * through. Scenes hand over to each other with a camera push and a cross-fade
 * rather than a page break, so it reads as a single continuous world.
 */
export default function Journey() {
  const rootRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [glLost, setGlLost] = useState(false)
  const mobile = useIsMobile()
  const reduced = useReducedMotion()
  const use3D = !mobile && !reduced && !glLost

  /*
   * Scroll choreography.
   *
   * One ScrollTrigger drives everything from a single continuous position, so
   * exactly one writer owns each property. (Chaining a timeline per chapter
   * made two scrubbed tweens fight over the same block's opacity, which left
   * several chapters' copy stacked on screen at once.)
   *
   * Scenes stack and only ever fade IN over the one below — never out — so a
   * hand-over never dips to black.
   */
  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const ctx = gsap.context(() => {
      const scenes = gsap.utils.toArray<HTMLElement>('[data-scene]')
      const blocks = gsap.utils.toArray<HTMLElement>('[data-block]')
      const last = CHAPTERS.length - 1

      if (PREFERS_REDUCED()) {
        gsap.set(scenes, { autoAlpha: 1, scale: 1 })
        gsap.set(blocks, { autoAlpha: 1, y: 0 })
        return
      }

      // quickSetter has no composite 'autoAlpha'/'scale' shorthand, so drive
      // each element through one css setter that writes every property at once.
      type Set = (v: Record<string, number | string>) => void
      const setter = (el: HTMLElement) => gsap.quickSetter(el, 'css') as unknown as Set
      const sceneSet = scenes.map(setter)
      const blockSet = blocks.map(setter)
      const vis = (v: number) => (v > 0.008 ? 'visible' : 'hidden')

      const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
      // Smooth ease so hand-overs don't read as linear dissolves
      const smooth = (v: number) => v * v * (3 - 2 * v)
      const range = (v: number, a: number, b: number) => smooth(clamp01((v - a) / (b - a)))

      let current = -1

      const render = (progress: number) => {
        const pos = progress * last // continuous chapter position

        scenes.forEach((_, i) => {
          const d = pos - i
          // Scene i covers everything below it once the camera reaches it,
          // and never fades back out — so a hand-over never dips to black.
          // The scene lands before its copy does, never the other way round.
          const alpha = i === 0 ? 1 : range(d, -0.82, -0.24)
          sceneSet[i]({
            opacity: alpha,
            visibility: vis(alpha),
            // Slow push: wide on approach, settled once centred.
            scale: 1.13 - 0.13 * clamp01((d + 1.15) / 1.15),
          })

          const near = Math.abs(d)
          const bAlpha = 1 - range(near, 0.16, 0.4)
          blockSet[i]({ opacity: bAlpha, visibility: vis(bAlpha), y: d * -34 })
        })

        const nearest = Math.max(0, Math.min(last, Math.round(pos)))
        if (nearest !== current) {
          current = nearest
          setActive(nearest)
        }
      }

      const st = ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => render(self.progress),
        onRefresh: (self) => render(self.progress),
      })
      render(st.progress)
    }, root)

    return () => {
      ctx.revert()
      ScrollTrigger.refresh()
    }
  }, [])

  /* Pointer drift — a few pixels of camera float, nothing more */
  useEffect(() => {
    const root = rootRef.current
    if (!root || mobile || PREFERS_REDUCED()) return
    const layer = root.querySelector<HTMLElement>('[data-camera]')
    if (!layer) return

    const xTo = gsap.quickTo(layer, 'x', { duration: 1.6, ease: 'power3.out' })
    const yTo = gsap.quickTo(layer, 'y', { duration: 1.6, ease: 'power3.out' })
    const onMove = (e: PointerEvent) => {
      xTo((e.clientX / window.innerWidth - 0.5) * -26)
      yTo((e.clientY / window.innerHeight - 0.5) * -18)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [mobile])


  return (
    <div ref={rootRef} className="relative">
      {/* The stage stays put while the page scrolls past it */}
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-ink">
        <div data-camera className="absolute inset-[-4%] will-change-transform">
          {CHAPTERS.map((c, i) => (
            <div key={c.id} data-scene className="absolute inset-0 will-change-transform">
              {/* The still is always the floor of a scene. WebGL sits on top as
                  an enhancement, so a canvas that is slow to paint — or that
                  lost its context — never exposes the chapter below. */}
              <img
                src={c.image}
                alt={`${c.title} — ben_sport 243`}
                loading={i === 0 ? 'eager' : 'lazy'}
                decoding="async"
                fetchPriority={i === 0 ? 'high' : 'auto'}
                className="size-full object-cover"
                style={{ objectPosition: c.focus }}
              />
              {c.id === 'matiere' && use3D && (
                <div className="absolute inset-0">
                  <Suspense fallback={null}>
                    <FabricScene src={c.image} onContextLost={() => setGlLost(true)} />
                  </Suspense>
                </div>
              )}
              {/* Colour grade + atmosphere, per scene */}
              <div
                className="absolute inset-0 mix-blend-soft-light opacity-70"
                style={{ background: c.tint }}
              />
              <div className="absolute inset-0 bg-ink/30" />
            </div>
          ))}
        </div>

        <div className="vignette grain pointer-events-none absolute inset-0" />
        <div className="scrim-bl pointer-events-none absolute inset-x-0 bottom-0 h-[72%]" />
        <div className="scrim-left pointer-events-none absolute inset-y-0 left-0 w-[62%]" />

        {/* Chapter copy, anchored bottom-left as in the reference */}
        <div className="edge pointer-events-none absolute inset-0 flex flex-col justify-end pb-[12vh] md:pb-[14vh]">
          <div className="relative">
            {CHAPTERS.map((c) => (
              <div key={c.id} data-block className="absolute bottom-0 left-0 w-full will-change-transform">
                <p className="eyebrow">{c.eyebrow}</p>
                <h2 className="display-xl mt-4 text-[15vw] text-bone md:mt-5 md:text-[6.6vw]">
                  {c.title}
                </h2>
                <span className="mt-6 block h-px w-24 bg-bone/45 md:mt-7 md:w-32" />
                <p className="body-s mt-5 max-w-[38ch] md:mt-6 md:max-w-[46ch]">{c.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Chapter counter */}
        <div className="edge pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between pb-6 md:pb-8">
          <span className="text-[0.68rem] tracking-[0.18em] text-bone/50">
            {CHAPTERS[active]?.index} / {String(CHAPTERS.length).padStart(2, '0')}
          </span>
          <div className="flex gap-2">
            {CHAPTERS.map((c, i) => (
              <span
                key={c.id}
                className={`h-px transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  i === active ? 'w-8 bg-bone' : 'w-4 bg-bone/30'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Scroll length: one viewport per chapter, and the anchor targets */}
      <div className="relative -mt-[100svh]">
        {CHAPTERS.map((c, i) => (
          <section key={c.id} id={c.id} data-panel={i} className="h-[100svh] w-full" aria-label={c.title} />
        ))}
      </div>
    </div>
  )
}
