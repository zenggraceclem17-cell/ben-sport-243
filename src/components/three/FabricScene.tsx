import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uIntensity;

  varying vec2 vUv;
  varying vec3 vNrm;

  float fabric(vec2 p) {
    float w  = sin(p.x * 2.4 + uTime * 0.62) * 0.085;
    w += sin(p.y * 1.7 - uTime * 0.48) * 0.105;
    w += sin((p.x + p.y) * 3.2 + uTime * 0.85) * 0.04;
    vec2 m = uMouse * vec2(1.5, 2.0);
    float d = distance(p, m);
    w += exp(-d * d * 1.15) * 0.34 * uIntensity;
    return w;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;
    float e = 0.06;
    float z  = fabric(pos.xy);
    float zx = fabric(pos.xy + vec2(e, 0.0));
    float zy = fabric(pos.xy + vec2(0.0, e));
    pos.z += z;

    vec3 tx = normalize(vec3(e, 0.0, zx - z));
    vec3 ty = normalize(vec3(0.0, e, zy - z));
    vNrm = normalize(cross(tx, ty));

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vNrm;

  void main() {
    // Refraction-like offset driven by the cloth normal
    vec2 uv = vUv + vNrm.xy * 0.035;
    float r = texture2D(uTex, uv + vNrm.xy * 0.004).r;
    vec3 c = texture2D(uTex, uv).rgb;
    c.r = mix(c.r, r, 0.6);

    vec3 lightDir = normalize(vec3(0.35, 0.75, 0.95));
    float diff = clamp(dot(normalize(vNrm), lightDir), 0.0, 1.0);
    float spec = pow(diff, 22.0);

    c *= 0.48 + diff * 0.95;
    c += spec * 0.42;
    c += vec3(0.02, 0.03, 0.06) * (1.0 - diff);

    float edge =
      smoothstep(0.0, 0.055, vUv.x) * smoothstep(1.0, 0.945, vUv.x) *
      smoothstep(0.0, 0.045, vUv.y) * smoothstep(1.0, 0.955, vUv.y);

    gl_FragColor = vec4(c, edge);
  }
`

/*
 * Uniforms are mutated in place inside useFrame — the standard react-three-fiber
 * pattern, which drives the GPU directly instead of re-rendering React each frame.
 */
// oxlint-disable react/immutability
function Fabric({ src }: { src: string }) {
  const texture = useLoader(THREE.TextureLoader, src)
  const groupRef = useRef<THREE.Group>(null)
  const viewport = useThree((state) => state.viewport)
  const gl = useThree((state) => state.gl)

  const target = useRef(new THREE.Vector2(0, 0))
  const current = useRef(new THREE.Vector2(0, 0))
  const active = useRef(0)
  const intensity = useRef(0)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uIntensity: { value: 0 },
      uTex: { value: texture },
    }),
    [texture],
  )

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 4
    texture.needsUpdate = true
  }, [texture])

  /*
   * The canvas is pointer-events:none so the copy above it stays selectable,
   * which means react-three-fiber never receives pointer events. Track the
   * pointer against the canvas rect ourselves instead.
   */
  useEffect(() => {
    const el = gl.domElement
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height) return
      const x = ((e.clientX - r.left) / r.width) * 2 - 1
      const y = -(((e.clientY - r.top) / r.height) * 2 - 1)
      target.current.set(x * 1.5, y * 1.9)
      active.current = x > -1 && x < 1 && y > -1 && y < 1 ? 1 : 0
    }
    const onLeave = () => {
      active.current = 0
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [gl])

  useFrame((_state, delta) => {
    const d = Math.min(delta, 0.05)
    current.current.lerp(target.current, 1 - Math.pow(0.001, d))
    intensity.current += (active.current - intensity.current) * d * 2.2

    uniforms.uTime.value += d
    uniforms.uMouse.value.copy(current.current)
    uniforms.uIntensity.value = intensity.current

    if (groupRef.current) {
      const t = uniforms.uTime.value
      // Slow idle rotation, gently biased toward the pointer
      groupRef.current.rotation.y = Math.sin(t * 0.14) * 0.22 + current.current.x * 0.1
      groupRef.current.rotation.x = -current.current.y * 0.05
      groupRef.current.position.y = Math.sin(t * 0.3) * 0.05
    }
  })

  // Fit the cloth to the viewport while keeping the jersey's portrait ratio
  const height = Math.min(viewport.height * 0.86, 5.4)
  const width = height * 0.78

  return (
    <group ref={groupRef}>
      <mesh>
        <planeGeometry args={[width, height, 72, 90]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}

export default function FabricScene({
  src,
  onContextLost,
}: {
  src: string
  onContextLost?: () => void
}) {
  return (
    <Canvas
      dpr={[1, 1.6]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 5], fov: 42 }}
      style={{ pointerEvents: 'none' }}
      onCreated={({ gl }) => {
        gl.setClearAlpha(0)
        // A lost context leaves an opaque canvas behind; hand back to the
        // static fallback instead of showing a blank plate.
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault()
          onContextLost?.()
        })
      }}
    >
      <Fabric src={src} />
    </Canvas>
  )
}
