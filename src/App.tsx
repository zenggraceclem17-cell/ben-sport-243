import { useCallback, useEffect, useState } from 'react'
import { ScrollTrigger } from './animations/gsap'
import { useSmoothScroll } from './hooks/useSmoothScroll'
import Preloader from './components/Preloader'
import Cursor from './components/Cursor'
import Nav from './components/Nav'
import Hero from './sections/Hero'
import Intro from './sections/Intro'
import Collections from './sections/Collections'
import Atelier3D from './sections/Atelier3D'
import Fullscreen from './sections/Fullscreen'
import Services from './sections/Services'
import Footer from './sections/Footer'

export default function App() {
  const [ready, setReady] = useState(false)

  useSmoothScroll(true)

  const onPreloaded = useCallback(() => setReady(true), [])

  /* Fonts and media settle after the curtain lifts — remeasure triggers then. */
  useEffect(() => {
    if (!ready) return
    const refresh = () => ScrollTrigger.refresh()
    const t = window.setTimeout(refresh, 350)
    window.addEventListener('load', refresh)
    document.fonts?.ready.then(refresh).catch(() => {})
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('load', refresh)
    }
  }, [ready])

  return (
    <>
      <Preloader onDone={onPreloaded} />
      <Cursor />
      <Nav ready={ready} />

      <main>
        <Hero ready={ready} />
        <Intro />
        <Collections />
        <Atelier3D />
        <Fullscreen />
        <Services />
      </main>

      <Footer />
    </>
  )
}
