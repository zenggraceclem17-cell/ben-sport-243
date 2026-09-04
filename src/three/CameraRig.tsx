import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { RAIL, fovAt, railAt } from '../config/journey'
import { journey } from '../hooks/useJourney'

/*
 * The camera is an external system driven imperatively every frame; writing to
 * it is the react-three-fiber pattern, not React state.
 */
// oxlint-disable react/immutability
/**
 * The single camera for the whole site. Position and lookAt follow two
 * separate Catmull-Rom curves, so the camera can pan independently of where it
 * is travelling — the panoramas the brief asks for.
 */
export default function CameraRig({ onProgress }: { onProgress: (p: number) => void }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera

  const { path, aim } = useMemo(() => {
    const toVec = (v: [number, number, number]) => new THREE.Vector3(...v)
    return {
      path: new THREE.CatmullRomCurve3(RAIL.positions.map(toVec), false, 'centripetal', 0.5),
      aim: new THREE.CatmullRomCurve3(RAIL.targets.map(toVec), false, 'centripetal', 0.5),
    }
  }, [])

  const pos = useRef(new THREE.Vector3())
  const look = useRef(new THREE.Vector3())
  const reported = useRef(-1)

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.05)

    if (journey.reduced) {
      journey.eased = journey.target
    } else {
      // Framerate-independent exponential damping.
      const k = 1 - Math.exp(-3.2 * dt)
      journey.eased += (journey.target - journey.eased) * k
    }

    const p = THREE.MathUtils.clamp(journey.eased, 0, 1)

    // Progress → rail position runs through each scene's own slice of the
    // curve, so a scene's `weight` buys it both scroll and curve.
    const u = railAt(p)
    path.getPoint(u, pos.current)
    aim.getPoint(u, look.current)
    camera.position.copy(pos.current)
    camera.lookAt(look.current)

    const fov = fovAt(p)
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }

    // Only tell React when the value has moved enough to matter on screen.
    if (Math.abs(p - reported.current) > 0.0015) {
      reported.current = p
      onProgress(p)
    }
  })

  return null
}
