import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { SceneProps } from '../../config/journey'
import { GEO, glow, place, rng, standard } from '../shared'

/*
 * Chapter two — the stands closing around the pitch.
 *
 * An elliptical bowl of instanced seat blocks with four floodlight masts. The
 * crowd is the seats themselves, breathing very slightly, so the tier is never
 * a still photograph.
 */

const SEATS = 2600
const CENTRE = new THREE.Vector3(0, 0, -86)

export default function Tribunes({ presence }: SceneProps) {
  const seats = useRef<THREE.InstancedMesh>(null)
  const seatColour = useMemo(() => standard({ color: '#2c4271', roughness: 0.85 }), [])
  const rail = useMemo(() => standard({ color: '#0f141d', roughness: 0.8 }), [])
  const mast = useMemo(() => standard({ color: '#191c22', roughness: 0.7, metalness: 0.4 }), [])
  const lamp = useMemo(
    () => standard({ color: '#fff4dd', emissive: '#ffe9c4', emissiveIntensity: 3 }),
    [],
  )

  const layout = useMemo(() => {
    const r = rng(9091)
    return Array.from({ length: SEATS }, (_, i) => {
      const tier = Math.floor(i / (SEATS / 9)) // nine rows of terracing
      const t = (i % (SEATS / 9)) / (SEATS / 9)
      const angle = t * Math.PI * 2
      const radius = 44 + tier * 3.4
      return {
        angle,
        radius,
        y: 3 + tier * 2.1,
        rx: 1.35,
        wobble: r(),
      }
    })
  }, [])

  useFrame((state) => {
    const mesh = seats.current
    if (!mesh) return
    const t = state.clock.elapsedTime
    place(mesh, SEATS, (i, o) => {
      const s = layout[i]
      const sway = Math.sin(t * 1.4 + s.wobble * 6.28) * 0.09
      o.position.set(
        CENTRE.x + Math.cos(s.angle) * s.radius * s.rx,
        s.y + sway,
        CENTRE.z + Math.sin(s.angle) * s.radius,
      )
      o.rotation.y = -s.angle
      o.scale.set(1.5, 0.5, 1.0)
    })
  })

  const masts: [number, number][] = [
    [-52, -40],
    [52, -40],
    [-52, -132],
    [52, -132],
  ]

  return (
    <group>
      <hemisphereLight intensity={0.62 * presence} color="#8fa5cc" groundColor="#0b0d12" />
      {masts.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 16, 0]} geometry={GEO.cylinder} material={mast} scale={[1.1, 32, 1.1]} />
          <mesh position={[0, 33, 0]} geometry={GEO.box} material={lamp} scale={[7, 2.6, 1.2]} />
          {/* Additive halo instead of a bloom pass — one quad per lamp. */}
          <sprite position={[0, 33, 0]} scale={[34, 24, 1]} material={glow('#ffe6b8', 0.5 * presence)} />
          <spotLight
            position={[0, 33, 0]}
            target-position={[CENTRE.x, 0, CENTRE.z]}
            angle={0.5}
            penumbra={0.85}
            distance={230}
            intensity={presence * 2200}
            color="#fff1d8"
          />
        </group>
      ))}

      <instancedMesh
        ref={seats}
        args={[GEO.box, seatColour, SEATS]}
        frustumCulled={false}
      />

      {/* Bowl floor and the wall the terracing sits on. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[CENTRE.x, 0, CENTRE.z]} material={rail}>
        <planeGeometry args={[260, 260]} />
      </mesh>
      <mesh position={[CENTRE.x, 1.4, CENTRE.z]} material={rail}>
        <cylinderGeometry args={[60, 60, 2.8, 48, 1, true]} />
      </mesh>
    </group>
  )
}
