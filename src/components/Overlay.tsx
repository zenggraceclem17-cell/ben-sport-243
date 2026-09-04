import { useEffect, useRef, useState } from 'react'
import { SCENES, sceneAt } from '../config/journey'
import styles from '../styles/overlay.module.css'

/**
 * The typographic layer: bottom-left, in the DOM (never drawn into the canvas),
 * so the copy stays selectable and readable by assistive tech.
 *
 * Exactly one block is legible at a time — the outgoing one finishes leaving
 * before the incoming one starts arriving.
 */
export default function Overlay({ progress }: { progress: number }) {
  const { scene } = sceneAt(progress)
  const [shown, setShown] = useState(scene)
  const [state, setState] = useState<'in' | 'out'>('in')
  const pending = useRef(scene)

  // Synchronising with a CSS transition's clock: the outgoing block must
  // finish leaving before the incoming one is swapped in, so that two blocks
  // are never legible at once.
  /* oxlint-disable react/set-state-in-effect */
  useEffect(() => {
    if (scene.id === shown.id) return
    pending.current = scene
    setState('out')
    const t = window.setTimeout(() => {
      setShown(pending.current)
      setState('in')
    }, 420)
    return () => window.clearTimeout(t)
  }, [scene, shown.id])
  /* oxlint-enable react/set-state-in-effect */

  return (
    <div className={styles.root} aria-live="polite">
      <div className={`${styles.block} ${state === 'in' ? styles.blockIn : styles.blockOut}`}>
        <h2 className={styles.title}>{shown.label}</h2>
        <span className={styles.rule} aria-hidden />
        <p className={styles.line}>{shown.lines[0]}</p>
        <p className={styles.line}>{shown.lines[1]}</p>
      </div>

      <div className={styles.progress}>
        <span className={styles.counter}>
          {String(shown.index + 1).padStart(2, '0')}
          <span className={styles.counterTotal}> / {String(SCENES.length).padStart(2, '0')}</span>
        </span>
        <span className={styles.bar} aria-hidden>
          <span className={styles.barFill} style={{ transform: `scaleY(${progress})` }} />
        </span>
      </div>
    </div>
  )
}
