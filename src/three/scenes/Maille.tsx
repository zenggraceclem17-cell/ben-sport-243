import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { SceneProps } from '../../config/journey'
import { GEO, place, standard } from '../shared'

/*
 * Chapter five — inside the knit.
 *
 * A jersey knit is interlocking loops, so the fabric is a grid of instanced
 * tori, every other one flipped, exactly as a knitting machine lays them. The
 * camera flies through the gap between two courses, which is the hand-over.
 */

const COLS = 34
const ROWS = 22
const LOOPS = COLS * ROWS

export default function Maille({ presence }: SceneProps) {
  const loops = useRef<THREE.InstancedMesh>(null)
  const yarn = useMemo(
    () => standard({ color: '#2f4d92', roughness: 0.66, metalness: 0.08 }),
    [],
  )
  const backing = useMemo(() => standard({ color: '#070a12', roughness: 1 }), [])

  const cells = useMemo(
    () =>
      Array.from({ length: LOOPS }, (_, i) => {
        const c = i % COLS
        const r = Math.floor(i / COLS)
        // A wall of knit square to the rail. Coupling the row to z, as an
        // earlier pass did, tilted the whole fabric into a diagonal the
        // camera flew alongside instead of into.
        return {
          x: (c - (COLS - 1) / 2) * 0.55,
          y: 2.0 + (r - (ROWS - 1) / 2) * 0.5,
          z: -252 + ((c + r) % 2) * 0.22,
          flip: (c + r) % 2 === 0,
          phase: (c * 0.7 + r * 1.3) % 6.28,
        }
      }),
    [],
  )

  useFrame((state) => {
    const mesh = loops.current
    if (!mesh) return
    const t = state.clock.elapsedTime
    // The weave breathes — a textile under tension, never a frozen still.
    place(mesh, LOOPS, (i, o) => {
      const c = cells[i]
      const breathe = Math.sin(t * 0.5 + c.phase) * 0.018
      o.position.set(c.x, c.y + breathe, c.z)
      o.rotation.set(Math.PI / 2, c.flip ? 0.55 : -0.55, 0)
      o.scale.setScalar(0.6 + breathe * 2)
    })
  })

  return (
    <group>
      <hemisphereLight intensity={0.5 * presence} color="#8fa6d8" groundColor="#05070d" />
      {/* Raking light: at this scale the relief of the loops is the subject. */}
      <directionalLight position={[7, 6, -232]} intensity={3.6 * presence} color="#cfe0ff" />
      <pointLight position={[-3.5, 1.2, -246]} intensity={presence * 34} distance={20} color="#7ea2ff" />

      <mesh position={[0, 2.0, -256]} material={backing}>
        <planeGeometry args={[60, 40]} />
      </mesh>

      <instancedMesh ref={loops} args={[GEO.torus, yarn, LOOPS]} frustumCulled={false} />
    </group>
  )
}
