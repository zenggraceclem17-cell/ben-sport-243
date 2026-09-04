import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { SceneProps } from '../../config/journey'

/**
 * Step-one stand-in. Its only job is to make the camera rail legible: a ground
 * plane and an instanced field of markers you can watch the camera fly through,
 * plus a slow drift of its own so the frame is never frozen at rest.
 *
 * Every real scene replaces one of these in journey.ts.
 */
export default function Placeholder({ local }: SceneProps) {
  const marks = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const COUNT = 260
  const seeds = useMemo(
    () =>
      Array.from({ length: COUNT }, (_, i) => {
        const a = i * 2.399963 // golden angle, an even scatter without clumping
        const r = 6 + (i / COUNT) * 80
        return {
          x: Math.cos(a) * r,
          z: -(i / COUNT) * 380 + Math.sin(a) * 12,
          h: 1.5 + ((i * 37) % 90) / 9,
          phase: (i % 20) / 20,
        }
      }),
    [],
  )

  useFrame((state) => {
    const mesh = marks.current
    if (!mesh) return
    const t = state.clock.elapsedTime
    for (let i = 0; i < COUNT; i++) {
      const s = seeds[i]
      dummy.position.set(s.x, s.h / 2 + Math.sin(t * 0.4 + s.phase * 6.28) * 0.35, s.z)
      dummy.scale.set(0.16, s.h, 0.16)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <group>
      <hemisphereLight intensity={0.35} color="#8fa6c8" groundColor="#0a0b0d" />
      <directionalLight position={[18, 40, 10]} intensity={0.9 + local * 0.3} color="#f4e6c8" />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -160]}>
        <planeGeometry args={[420, 700]} />
        <meshStandardMaterial color="#0c0d10" roughness={0.95} metalness={0} />
      </mesh>

      <instancedMesh ref={marks} args={[undefined, undefined, COUNT]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#c9cdd6" roughness={0.6} metalness={0.1} />
      </instancedMesh>
    </group>
  )
}
