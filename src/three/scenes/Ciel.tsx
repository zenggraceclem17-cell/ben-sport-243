import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { SceneProps } from '../../config/journey'
import { GEO, place, rng, standard } from '../shared'

/*
 * Chapter one — the night sky over Kinshasa.
 *
 * A slab of cloud the camera descends into, the city burning faintly below,
 * stars above. The clouds are instanced billboards: one draw call, one shader,
 * camera-facing without any CPU work per frame.
 */

const CLOUDS = 420
const LIGHTS = 900

const cloudVertex = /* glsl */ `
  attribute float aSize;
  attribute float aSeed;
  varying vec2 vUv;
  varying float vSeed;

  void main() {
    vUv = uv;
    vSeed = aSeed;
    // Billboard: take the instance origin into view space, then offset on the
    // screen-aligned axes. The quad always faces the camera, at any angle.
    vec4 centre = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    centre.xy += position.xy * aSize;
    gl_Position = projectionMatrix * centre;
  }
`

const cloudFragment = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uPresence;
  uniform vec3 uLow;
  uniform vec3 uHigh;
  varying vec2 vUv;
  varying float vSeed;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 p = vUv - 0.5;
    float d = length(p) * 2.0;
    float soft = smoothstep(1.0, 0.05, d);
    float n = fbm(vUv * 3.4 + vec2(vSeed * 12.0, uTime * 0.015));
    // Lit from below by the city, so the underside carries the warmth.
    vec3 col = mix(uLow, uHigh, smoothstep(0.15, 0.85, vUv.y + n * 0.3));
    float a = soft * (0.44 + 0.46 * n) * uPresence;
    if (a < 0.004) discard;
    gl_FragColor = vec4(col, a);
  }
`

/*
 * Shader uniforms are mutated per frame rather than re-created: that is the
 * react-three-fiber contract, and it keeps React out of the render loop.
 */
// oxlint-disable react/immutability
export default function Ciel({ presence, local }: SceneProps) {
  const clouds = useRef<THREE.InstancedMesh>(null)
  // Write to the material that is actually rendering, rather than to a
  // uniforms object held alongside it.
  const mat = useRef<THREE.ShaderMaterial>(null)
  const lights = useRef<THREE.InstancedMesh>(null)
  const drift = useRef(0)

  const { sizes, seeds, uniforms } = useMemo(() => {
    const r = rng(1207)
    const sizes = new Float32Array(CLOUDS)
    const seeds = new Float32Array(CLOUDS)
    for (let i = 0; i < CLOUDS; i++) {
      sizes[i] = 9 + r() * 17
      seeds[i] = r()
    }
    return {
      sizes,
      seeds,
      uniforms: {
        uTime: { value: 0 },
        uPresence: { value: 0 },
        // Underlit by the city, topped by moonlight: the bank has to sit well
        // above the background to read as a surface rather than a smudge.
        uLow: { value: new THREE.Color('#7d5c40') },
        uHigh: { value: new THREE.Color('#cdd8ea') },
      },
    }
  }, [])

  const cloudSpots = useMemo(() => {
    const r = rng(77)
    return Array.from({ length: CLOUDS }, () => ({
      x: (r() - 0.5) * 300,
      // A slab straddling the rail's descent (y 92 → 56), so the camera flies
      // into the bank rather than looking at it from outside.
      y: 38 + r() * 22,
      z: 160 - r() * 230,
      speed: 0.4 + r() * 0.9,
    }))
  }, [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    if (mat.current) {
      mat.current.uniforms.uTime.value = state.clock.elapsedTime
      mat.current.uniforms.uPresence.value = presence
    }
    drift.current += dt

    // The cloud bank keeps moving whether or not the page is scrolling.
    if (clouds.current) {
      place(clouds.current, CLOUDS, (i, o) => {
        const s = cloudSpots[i]
        o.position.set(
          s.x + Math.sin(drift.current * 0.06 * s.speed + i) * 9,
          s.y + Math.sin(drift.current * 0.12 + i * 0.7) * 1.1,
          s.z,
        )
      })
    }
  })

  return (
    <group>
      <hemisphereLight
        intensity={0.5 * presence}
        color="#93a6c6"
        groundColor="#2a1d17"
      />
      <directionalLight
        position={[-60, 40, 60]}
        intensity={0.5 * presence}
        color="#e8c69a"
      />

      {/* The city, far below: a field of warm points, not geometry. */}
      <instancedMesh
        ref={(m) => {
          lights.current = m
          if (m) {
            const r = rng(404)
            place(m, LIGHTS, (_, o) => {
              o.position.set((r() - 0.5) * 620, 0.4, 120 - r() * 460)
              o.scale.setScalar(0.5 + r() * 1.1)
            })
          }
        }}
        args={[GEO.box, undefined, LIGHTS]}
        frustumCulled={false}
      >
        <meshBasicMaterial
          color="#ffc98a"
          transparent
          opacity={0.85 * presence}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </instancedMesh>

      {/* Ground haze so the city reads as distance, not a floating grid. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -120]}>
        <planeGeometry args={[900, 700]} />
        <primitive object={standard({ color: '#14100e', roughness: 1 })} attach="material" />
      </mesh>

      <instancedMesh ref={clouds} args={[undefined, undefined, CLOUDS]} frustumCulled={false}>
        <planeGeometry args={[1, 1]}>
          <instancedBufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
          <instancedBufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
        </planeGeometry>
        <shaderMaterial
          ref={mat}
          uniforms={uniforms}
          vertexShader={cloudVertex}
          fragmentShader={cloudFragment}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </instancedMesh>

      {/* A last cloud right on the rail: the camera passes through it into the
          stands, which is the hand-over rather than a cut. */}
      <mesh position={[3, 58, 30]} scale={[46, 20, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          color="#8d9ab2"
          transparent
          opacity={0.5 * presence * Math.max(0, local - 0.55) * 2.2}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
