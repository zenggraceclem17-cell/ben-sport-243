import { useEffect, useState } from 'react'
import styles from '../styles/loader.module.css'

/**
 * Real preload: the curtain lifts once fonts are resolved and the first frame
 * has actually been rendered, not on a timer.
 */
export default function Loader({ done, onHidden }: { done: boolean; onHidden: () => void }) {
  const [pct, setPct] = useState(0)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    let frame = 0
    const tick = () => {
      setPct((v) => {
        // Creep toward 92% while loading, then let `done` carry it home.
        const ceiling = done ? 100 : 92
        const next = v + (ceiling - v) * 0.06
        return next > 99.4 && done ? 100 : next
      })
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [done])

  useEffect(() => {
    if (!done || pct < 99.5) return
    const t = window.setTimeout(() => {
      setGone(true)
      onHidden()
    }, 760)
    return () => window.clearTimeout(t)
  }, [done, pct, onHidden])

  if (gone) return null

  return (
    <div className={`${styles.root} ${done && pct >= 99.5 ? styles.lift : ''}`}>
      <div className={styles.mark}>
        ben_sport<span>243</span>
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
