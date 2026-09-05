import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { SceneProps } from '../../config/journey'
import { GEO, glow, place, rng } from '../shared'

/*
 * Chapter three — skimming the pitch.
 *
 * The grass, its mowing stripes and the painted lines are all one fragment
 * shader on a single plane: no texture to download, and the lines stay crisp
 * however close the camera gets.
 */

const MOTES = 420

const pitchVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const pitchFragment = /* glsl */ `
  precision highp float;
  uniform float uPresence;
  uniform float uTime;
  varying vec2 vUv;

  float line(float v, float at, float w) {
    return smoothstep(w, 0.0, abs(v - at));
  }

  void main() {
    // Mown stripes across the short axis.
    float stripe = step(0.5, fract(vUv.y * 11.0));
    vec3 grass = mix(vec3(0.055, 0.105, 0.062), vec3(0.075, 0.140, 0.080), stripe);

    // Markings, in pitch-relative coordinates.
    float w = 0.0016;
    float paint = 0.0;
    paint += line(vUv.x, 0.5, w * 1.4);                       // halfway line
    paint += line(vUv.x, 0.045, w) + line(vUv.x, 0.955, w);   // goal lines
    paint += line(vUv.y, 0.06, w) + line(vUv.y, 0.94, w);     // touchlines
    // Centre circle
    vec2 c = (vUv - vec2(0.5, 0.5)) * vec2(1.9, 1.0);
    paint += smoothstep(w * 2.2, 0.0, abs(length(c) - 0.115));
    // Penalty boxes
    float boxY = step(0.24, vUv.y) * step(vUv.y, 0.76);
    paint += boxY * (line(vUv.x, 0.17, w) + line(vUv.x, 0.83, w));
    paint += step(0.045, vUv.x) * step(vUv.x, 0.17) * (line(vUv.y, 0.24, w) + line(vUv.y, 0.76, w));
    paint += step(0.83, vUv.x) * step(vUv.x, 0.955) * (line(vUv.y, 0.24, w) + line(vUv.y, 0.76, w));

    vec3 col = mix(grass, vec3(0.86, 0.88, 0.86), clamp(paint, 0.0, 1.0) * 0.85);

    // Four pools of floodlight, breathing very slightly.
    float pool = 0.0;
    pool += smoothstep(0.62, 0.0, length((vUv - vec2(0.22, 0.3)) * vec2(1.7, 1.0)));
    pool += smoothstep(0.62, 0.0, length((vUv - vec2(0.78, 0.3)) * vec2(1.7, 1.0)));
    pool += smoothstep(0.62, 0.0, length((vUv - vec2(0.22, 0.7)) * vec2(1.7, 1.0)));
    pool += smoothstep(0.62, 0.0, length((vUv - vec2(0.78, 0.7)) * vec2(1.7, 1.0)));
    pool *= 0.42 + 0.03 * sin(uTime * 0.7);

    col *= 0.22 + pool;
    gl_FragColor = vec4(col * uPresence, uPresence);
  }
`

/*
 * Shader uniforms are mutated per frame rather than re-created: that is the
 * react-three-fiber contract, and it keeps React out of the render loop.
 */
// oxlint-disable react/immutability
export default function Terrain({ presence }: SceneProps) {
  const motes = useRef<THREE.InstancedMesh>(null)
  const mat = useRef<THREE.ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({ uPresence: { value: 0 }, uTime: { value: 0 } }),
    [],
  )

  const dust = useMemo(() => {
    const r = rng(5150)
    return Array.from({ length: MOTES }, () => ({
      x: (r() - 0.5) * 90,
      y: 0.4 + r() * 9,
      z: -40 - r() * 110,
      speed: 0.15 + r() * 0.5,
      phase: r() * 6.28,
    }))
  }, [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (mat.current) {
      mat.current.uniforms.uPresence.value = presence
      mat.current.uniforms.uTime.value = t
    }
    const mesh = motes.current
    if (!mesh) return
    // Dust hanging in the floodlight beams — the scene's own motion.
    place(mesh, MOTES, (i, o) => {
      const d = dust[i]
      o.position.set(
        d.x + Math.sin(t * d.speed * 0.4 + d.phase) * 1.6,
        d.y + Math.sin(t * d.speed + d.phase) * 0.7,
        d.z,
      )
      o.scale.setScalar(0.045)
    })
  })

  return (
    <group>
      <hemisphereLight intensity={0.22 * presence} color="#a8bcd8" groundColor="#0a0d0a" />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -86]}>
        <planeGeometry args={[76, 118]} />
        <shaderMaterial
          ref={mat}
          uniforms={uniforms}
          vertexShader={pitchVertex}
          fragmentShader={pitchFragment}
          transparent
        />
      </mesh>

      {[
        [-44, -46],
        [44, -46],
        [-44, -126],
        [44, -126],
      ].map(([x, z], i) => (
        <sprite key={i} position={[x, 22, z]} scale={[46, 34, 1]} material={glow('#ffeaba', 0.32 * presence)} />
      ))}

      <instancedMesh ref={motes} args={[GEO.sphere, undefined, MOTES]} frustumCulled={false}>
        <meshBasicMaterial color="#ffeccb" transparent opacity={0.5 * presence} toneMapped={false} />
      </instancedMesh>
    </group>
  )
}
