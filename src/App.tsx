import { useCallback, useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei'
import { SCENES, sceneAt } from './config/journey'
import { BRAND } from './config/brand'
import { useJourney, journey } from './hooks/useJourney'
import { hasWebGL } from './three/hasWebGL'
import CameraRig from './three/CameraRig'
import Overlay from './components/Overlay'
import Loader from './components/Loader'
import NoWebGL from './components/NoWebGL'

/** Grace band around a scene's range: unload distance and cross-fade window. */
const MARGIN = 0.045

const smoothstep = (t: number) => t * t * (3 - 2 * t)

export default function App() {
  const { trackRef, heightVh } = useJourney()
  const [progress, setProgress] = useState(0)
  const [firstFrame, setFirstFrame] = useState(false)
  const [lifted, setLifted] = useState(false)
  // Pixel ratio ceiling, lowered when the frame budget slips.
  const [dpr, setDpr] = useState(2)

  const webgl = useMemo(() => hasWebGL(), [])
  const reduced = journey.reduced

  const onProgress = useCallback((p: number) => setProgress(p), [])
  const onCreated = useCallback(() => setFirstFrame(true), [])

  // Only the scenes near the camera stay mounted; the rest unload once the
  // camera has left them behind, never before. MARGIN is that grace band, and
  // it doubles as the cross-fade window for each scene's own lighting.
  const live = SCENES.filter(
    (s) => progress >= s.range[0] - MARGIN && progress <= s.range[1] + MARGIN,
  )
  const { scene: current } = sceneAt(progress)

  if (!webgl) {
    return (
      <>
        <Masthead />
        <NoWebGL note="Rendu 3D indisponible sur cet appareil — voici le voyage en texte." />
      </>
    )
  }

  if (reduced) {
    return (
      <>
        <Masthead />
        <NoWebGL note="Mouvement réduit — le voyage est présenté en chapitres fixes." />
      </>
    )
  }

  return (
    <>
      <Loader done={firstFrame} onHidden={() => setLifted(true)} />
      <Masthead />

      <div className="stage">
        <Canvas
          dpr={[1, dpr]}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          camera={{ position: [0, 92, 130], fov: SCENES[0].fov, near: 0.1, far: 900 }}
          onCreated={onCreated}
        >
          {/* Hold 60 fps on a mid-range laptop by giving up resolution before
              giving up frames: the monitor lowers the ceiling under load and
              raises it again once there is headroom. */}
          <PerformanceMonitor
            onDecline={() => setDpr((d) => Math.max(1, d - 0.5))}
            onIncline={() => setDpr((d) => Math.min(2, d + 0.5))}
          />
          <AdaptiveDpr pixelated />
          <color attach="background" args={['#0a0b0d']} />
          <fog attach="fog" args={['#0a0b0d', 40, 300]} />
          <CameraRig onProgress={onProgress} />
          {live.map((s) => {
            const span = s.range[1] - s.range[0]
            const local = (progress - s.range[0]) / span
            // 1 inside the scene, easing to 0 across the margin either side.
            const outside =
              progress < s.range[0]
                ? (s.range[0] - progress) / MARGIN
                : progress > s.range[1]
                  ? (progress - s.range[1]) / MARGIN
                  : 0
            const presence = smoothstep(1 - Math.min(1, outside))
            const Scene = s.component
            return (
              <Scene
                key={s.id}
                local={Math.max(0, Math.min(1, local))}
                progress={progress}
                presence={presence}
              />
            )
          })}
        </Canvas>
      </div>

      {lifted && <Overlay progress={progress} />}

      {/* The scroll track: one viewport per unit of scene weight. */}
      <div ref={trackRef} className="track" style={{ height: `${heightVh}svh` }}>
        {SCENES.map((s) => (
          <section
            key={s.id}
            id={s.id}
            aria-label={s.label}
            style={{ height: `${s.weight * 100}svh` }}
          />
        ))}
      </div>

      <span className="sr-only" aria-live="polite">
        {current.label}
      </span>
    </>
  )
}

function Masthead() {
  return (
    <header className="masthead">
      <span className="wordmark">
        {BRAND.name}
        <span>{BRAND.suffix}</span>
      </span>
      <span className="masthead-meta">{BRAND.place}</span>
    </header>
  )
}
