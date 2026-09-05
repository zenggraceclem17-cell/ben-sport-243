import { useEffect, useState } from 'react'
import styles from '../styles/loader.module.css'
import { BRAND } from '../config/brand'

/**
 * Real preload: the curtain lifts once fonts are resolved and the first frame
 * has actually been rendered, not on a timer.
 */
export default function Loader({ done, onHidden }: { done: boolean; onHidden: () => void }) {
  const [pct, setPct] = useState(0)
  const [gone, setGone] = useState(false)

  /*
   * The counter advances on elapsed time, not on frames, so a slow first paint
   * does not leave the curtain sitting at 40% while the site is already ready
   * behind it. It creeps to 92% on its own and only completes once `done`
   * says the first frame has actually rendered.
   */
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      setPct((v) => {
        const ceiling = done ? 100 : 92
        const rate = done ? 220 : 62 // percent per second
        return Math.min(ceiling, v + rate * dt)
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [done])

  useEffect(() => {
    if (!done || pct < 99.9) return
    const t = window.setTimeout(() => {
      setGone(true)
      onHidden()
    }, 700)
    return () => window.clearTimeout(t)
  }, [done, pct, onHidden])

  if (gone) return null

  return (
    <div className={`${styles.root} ${done && pct >= 99.9 ? styles.lift : ''}`}>
      <div className={styles.mark}>
        {BRAND.name}
        <span>{BRAND.suffix}</span>
      </div>
      <div className={styles.foot}>
        <span className={styles.rail}>
          <span className={styles.fill} style={{ transform: `scaleX(${pct / 100})` }} />
        </span>
        <span className={styles.pct}>{String(Math.round(pct)).padStart(3, '0')}</span>
      </div>
    </div>
  )
}
