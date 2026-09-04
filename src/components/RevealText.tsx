import { useEffect, useRef, createElement, type ElementType } from 'react'
import { revealLines } from '../animations/reveal'

type Props = {
  text: string
  as?: ElementType
  className?: string
  start?: string
  stagger?: number
  delay?: number
}

/** Line-masked text that rises into view on scroll. Use \n to break lines. */
export default function RevealText({
  text,
  as = 'p',
  className = '',
  start,
  stagger,
  delay,
}: Props) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    return revealLines(el, { start, stagger, delay })
  }, [text, start, stagger, delay])

  // The ref object is forwarded, not read during render.
  // oxlint-disable-next-line react/refs
  return createElement(as, { ref, className, 'data-text': text }, text)
}
