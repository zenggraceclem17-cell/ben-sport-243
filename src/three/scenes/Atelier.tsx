import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { SceneProps } from '../../config/journey'
import { GEO, glow, place, rng, standard } from '../shared'

/*
 * Chapter four — the workshop, entered through its window.
 *
 * The camera passes physically through the glass bay at z ≈ -140, which is the
 * hand-over from the pitch. Inside: benches, a heat press, shirts on a rail,
 * and lamps whose light falls off fast enough to leave the corners dark.
 */

const MOTES = 300

export default function Atelier({ presence, local }: SceneProps) {
  const motes = useRef<THREE.InstancedMesh>(null)

  const wood = useMemo(() => standard({ color: '#241a13', roughness: 0.92 }), [])
  const metal = useMemo(() => standard({ color: '#20242b', roughness: 0.45, metalness: 0.6 }), [])
  const wall = useMemo(() => standard({ color: '#0e1013', roughness: 1 }), [])
  const bulb = useMemo(
    () => standard({ color: '#fff2d8', emissive: '#ffe6bb', emissiveIntensity: 4 }),
    [],
  )
  const cloth = useMemo(() => standard({ color: '#1d3f8a', roughness: 0.86 }), [])
  const clothB = useMemo(() => standard({ color: '#6d1526', roughness: 0.86 }), [])

  const dust = useMemo(() => {
    const r = rng(3311)
    return Array.from({ length: MOTES }, () => ({
      x: (r() - 0.5) * 16,
      y: 0.6 + r() * 4.4,
      z: -150 - r() * 52,
      speed: 0.1 + r() * 0.35,
      phase: r() * 6.28,
    }))
  }, [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const mesh = motes.current
    if (!mesh) return
    place(mesh, MOTES, (i, o) => {
      const d = dust[i]
      o.position.set(
        d.x + Math.sin(t * d.speed + d.phase) * 0.5,
        d.y + Math.sin(t * d.speed * 0.7 + d.phase) * 0.35,
        d.z,
      )
      o.scale.setScalar(0.022)
    })
  })

  const lamps: [number, number][] = [
    [-3.2, -152],
    [2.6, -170],
    [-1.6, -190],
  ]

  return (
    <group>
      <hemisphereLight intensity={0.1 * presence} color="#5f6f8a" groundColor="#0a0a0c" />

      {/* The glass the camera flies through. It fades out as we cross it, so
          it never blocks the view once we are inside. */}
      <mesh position={[0, 3, -140]}>
        <planeGeometry args={[26, 12]} />
        <meshPhysicalMaterial
          color="#9fb4cf"
          transparent
          opacity={0.16 * presence * (1 - Math.min(1, local * 3))}
          roughness={0.05}
          metalness={0}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 3, -140.1]} geometry={GEO.box} material={metal} scale={[26.4, 0.16, 0.3]} />
      <mesh position={[0, 9, -140.1]} geometry={GEO.box} material={metal} scale={[26.4, 0.16, 0.3]} />

      {/* Shell: floor, ceiling, back wall, two sides. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -176]} material={wall}>
        <planeGeometry args={[28, 80]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 9.5, -176]} material={wall}>
        <planeGeometry args={[28, 80]} />
      </mesh>
      <mesh position={[0, 4.75, -214]} material={wall}>
        <planeGeometry args={[28, 10]} />
      </mesh>
      <mesh rotation={[0, Math.PI / 2, 0]} position={[-13.8, 4.75, -176]} material={wall}>
        <planeGeometry args={[80, 10]} />
      </mesh>
      <mesh rotation={[0, -Math.PI / 2, 0]} position={[13.8, 4.75, -176]} material={wall}>
        <planeGeometry args={[80, 10]} />
      </mesh>

      {/* Benches down both sides, and the heat press on the right-hand one. */}
      {[-9, 9].map((x) =>
        [-150, -166, -182, -198].map((z) => (
          <group key={`${x}${z}`}>
            <mesh position={[x, 1.5, z]} geometry={GEO.box} material={wood} scale={[4.4, 0.22, 11]} />
            <mesh position={[x, 0.75, z]} geometry={GEO.box} material={metal} scale={[0.24, 1.5, 0.24]} />
          </group>
        )),
      )}
      <mesh position={[9, 2.3, -166]} geometry={GEO.box} material={metal} scale={[3.2, 1.4, 2.6]} />
      <mesh position={[9, 3.15, -166]} geometry={GEO.box} material={metal} scale={[3.4, 0.3, 2.8]} />

      {/* Shirts waiting on a rail, alternating two club colours. */}
      <mesh position={[-9, 6.4, -182]} geometry={GEO.cylinder} material={metal} scale={[0.08, 11, 0.08]} rotation={[Math.PI / 2, 0, 0]} />
      {Array.from({ length: 9 }, (_, i) => (
        <mesh
          key={i}
          position={[-9, 5.2, -187 + i * 1.15]}
          geometry={GEO.box}
          material={i % 2 ? cloth : clothB}
          scale={[1.9, 2.2, 0.16]}
        />
      ))}

      {lamps.map(([x, z], i) => (
        <group key={i} position={[x, 8.2, z]}>
          <mesh geometry={GEO.cylinder} material={metal} scale={[0.05, 2.4, 0.05]} position={[0, 1.2, 0]} />
          <mesh geometry={GEO.cone} material={metal} scale={[2.2, 1.1, 2.2]} rotation={[Math.PI, 0, 0]} />
          <mesh geometry={GEO.sphere} material={bulb} scale={0.5} position={[0, -0.5, 0]} />
          <sprite position={[0, -0.5, 0]} scale={[9, 9, 1]} material={glow('#ffdca8', 0.45 * presence)} />
          <pointLight
            position={[0, -0.6, 0]}
            intensity={presence * 42}
            distance={22}
            decay={2}
            color="#ffe3b4"
          />
        </group>
      ))}

      <instancedMesh ref={motes} args={[GEO.sphere, undefined, MOTES]} frustumCulled={false}>
        <meshBasicMaterial color="#ffe8c4" transparent opacity={0.42 * presence} toneMapped={false} />
      </instancedMesh>
    </group>
  )
}
