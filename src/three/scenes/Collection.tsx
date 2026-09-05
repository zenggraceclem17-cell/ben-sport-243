import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { SceneProps } from '../../config/journey'
import { GEO, glow, standard } from '../shared'

/*
 * Chapter six — out into the showroom at first light.
 *
 * Rails of shirts under a window. Each shirt sways on its own slow period, so
 * the room keeps breathing after the scroll stops.
 */

const PER_RAIL = 11

export default function Collection({ presence }: SceneProps) {
  const group = useRef<THREE.Group>(null)

  const floor = useMemo(() => standard({ color: '#0d0f13', roughness: 0.34, metalness: 0.22 }), [])
  const wall = useMemo(() => standard({ color: '#12141a', roughness: 1 }), [])
  const metal = useMemo(() => standard({ color: '#2a2f38', roughness: 0.4, metalness: 0.7 }), [])

  // The DRC flag, worn quietly: blue, yellow, red across the rails.
  const palette = useMemo(
    () => [
      standard({ color: '#123a9c', roughness: 0.85 }),
      standard({ color: '#c8a11a', roughness: 0.85 }),
      standard({ color: '#8e1421', roughness: 0.85 }),
      standard({ color: '#101318', roughness: 0.85 }),
      standard({ color: '#c9ccd2', roughness: 0.85 }),
    ],
    [],
  )

  // The rail runs down x ≈ -2 → 6, so the racks sit clear of it on both
  // flanks; a rack parked on the path reads as a wall, not a showroom.
  const rails: { x: number; z: number }[] = [
    { x: -11, z: -300 },
    { x: 12, z: -318 },
    { x: -11.5, z: -342 },
  ]

  useFrame((state) => {
    if (!group.current) return
    const t = state.clock.elapsedTime
    group.current.children.forEach((rail, ri) => {
      rail.children.forEach((child, ci) => {
        if (ci === 0) return // the bar itself
        child.rotation.z = Math.sin(t * 0.45 + ri * 1.3 + ci * 0.6) * 0.035
      })
    })
  })

  return (
    <group>
      <hemisphereLight intensity={0.34 * presence} color="#b9c9e4" groundColor="#0b0d11" />
      {/* Dawn through a window off to the left. */}
      <directionalLight position={[-24, 12, -300]} intensity={1.5 * presence} color="#ffd7ab" />
      <sprite position={[-22, 8, -318]} scale={[40, 30, 1]} material={glow('#ffcf9c', 0.4 * presence)} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -310]} material={floor}>
        <planeGeometry args={[70, 110]} />
      </mesh>
      <mesh position={[0, 7, -356]} material={wall}>
        <planeGeometry args={[70, 22]} />
      </mesh>

      <group ref={group}>
        {rails.map((r, ri) => (
          <group key={ri} position={[r.x, 0, r.z]}>
            <mesh
              geometry={GEO.cylinder}
              material={metal}
              position={[0, 5.4, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[0.1, 13, 0.1]}
            />
            {Array.from({ length: PER_RAIL }, (_, i) => (
              <mesh
                key={i}
                geometry={GEO.box}
                material={palette[(i + ri) % palette.length]}
                position={[0, 3.9, -6 + i * 1.2]}
                scale={[2.1, 2.6, 0.14]}
              />
            ))}
          </group>
        ))}
      </group>
    </group>
  )
}
