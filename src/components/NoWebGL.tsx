import { SCENES } from '../config/journey'

/** Shown when WebGL is unavailable, and when motion is not welcome. */
export default function NoWebGL({ note }: { note?: string }) {
  return (
    <div className="reduced-list">
      {note && <p className="masthead-meta">{note}</p>}
      {SCENES.map((s) => (
        <section key={s.id} id={s.id}>
          <h2>{s.label}</h2>
          <p>{s.lines[0]}</p>
          <p>{s.lines[1]}</p>
        </section>
      ))}
    </div>
  )
}
