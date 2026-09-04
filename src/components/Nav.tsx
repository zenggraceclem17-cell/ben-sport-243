import { useEffect, useRef, useState } from 'react'
import { gsap } from '../animations/gsap'
import { getLenis } from '../hooks/useSmoothScroll'
import { NAV_LINKS } from '../data/site'
import Wordmark from './Wordmark'
import Magnetic from './Magnetic'

export default function Nav({ ready }: { ready: boolean }) {
  const rootRef = useRef<HTMLElement>(null)
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    if (!ready || !rootRef.current) return
    gsap.fromTo(
      rootRef.current.querySelectorAll('[data-nav-item]'),
      { y: -26, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.3, ease: 'expo.out', stagger: 0.07, delay: 0.15 },
    )
  }, [ready])

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setHidden(y > 140 && y > last)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const lenis = getLenis()
    if (open) lenis?.stop()
    else lenis?.start()
  }, [open])

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    setOpen(false)
    const target = document.querySelector(href)
    if (!target) return
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(target as HTMLElement, { offset: 0, duration: 1.5 })
    else target.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <header
        ref={rootRef}
        className={`fixed inset-x-0 top-0 z-[150] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          hidden && !open ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        <nav className="edge flex items-center justify-between py-5 mix-blend-difference md:py-7">
          <a
            href="#top"
            onClick={go('#top')}
            data-nav-item
            data-cursor="link"
            aria-label="ben_sport 243, retour en haut"
          >
            <Wordmark className="text-base md:text-lg" colored={false} />
          </a>

          <ul className="hidden items-center gap-9 md:flex">
            {NAV_LINKS.map((link) => (
              <li key={link.href} data-nav-item>
                <a
                  href={link.href}
                  onClick={go(link.href)}
                  data-cursor="link"
                  className="group relative text-[0.72rem] font-medium uppercase tracking-[0.2em] text-bone"
                >
                  {link.label}
                  <span className="absolute -bottom-1 left-0 h-px w-full origin-right scale-x-0 bg-bone transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:origin-left group-hover:scale-x-100" />
                </a>
              </li>
            ))}
          </ul>

          <div data-nav-item className="hidden md:block">
            <Magnetic strength={0.4}>
              <a
                href="#contact"
                onClick={go('#contact')}
                data-cursor="link"
                className="inline-flex items-center gap-3 border border-bone/30 px-5 py-2.5 text-[0.68rem] font-medium uppercase tracking-[0.2em] text-bone transition-colors duration-500 hover:border-bone"
              >
                Commander
                <span className="size-1.5 rounded-full bg-drc-yellow" />
              </a>
            </Magnetic>
          </div>

          <button
            data-nav-item
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
            className="flex flex-col items-end gap-[5px] py-2 md:hidden"
          >
            <span
              className={`h-px bg-bone transition-all duration-500 ${open ? 'w-6 translate-y-[6px] rotate-45' : 'w-7'}`}
            />
            <span
              className={`h-px bg-bone transition-all duration-500 ${open ? 'w-6 -translate-y-0 -rotate-45' : 'w-5'}`}
            />
          </button>
        </nav>
      </header>

      {/* Mobile overlay */}
      <div
        className={`fixed inset-0 z-[140] flex flex-col justify-center bg-ink px-6 transition-[clip-path] duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] md:hidden ${
          open ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        style={{ clipPath: open ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)' }}
      >
        <ul className="space-y-2">
          {NAV_LINKS.map((link, i) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={go(link.href)}
                className="display block py-2 text-[11.5vw] text-bone transition-opacity duration-500"
                style={{
                  opacity: open ? 1 : 0,
                  transform: open ? 'translateY(0)' : 'translateY(24px)',
                  transition: `opacity 700ms ${180 + i * 70}ms cubic-bezier(0.16,1,0.3,1), transform 700ms ${180 + i * 70}ms cubic-bezier(0.16,1,0.3,1)`,
                }}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="eyebrow mt-12">Kinshasa · RDC · Depuis 2022</p>
      </div>
    </>
  )
}
