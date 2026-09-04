type Props = {
  className?: string
  /** Renders the 243 digits in the DRC flag colours. */
  colored?: boolean
}

/** Typographic lockup of the ben_sport 243 logo. */
export default function Wordmark({ className = '', colored = true }: Props) {
  return (
    <span className={`inline-flex items-baseline leading-none tracking-[-0.04em] ${className}`}>
      <span className="font-display font-extrabold lowercase">ben_sport</span>
      <span aria-hidden className="mx-[0.22em] w-px self-stretch bg-current opacity-40" />
      <span className="font-display font-extrabold">
        <span className={colored ? 'text-drc-blue' : undefined}>2</span>
        <span className={colored ? 'text-drc-yellow' : undefined}>4</span>
        <span className={colored ? 'text-drc-red' : undefined}>3</span>
      </span>
    </span>
  )
}
