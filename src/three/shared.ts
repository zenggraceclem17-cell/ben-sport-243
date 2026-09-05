import * as THREE from 'three'

/*
 * Shared geometry and material registries.
 *
 * Every scene draws from these, so a box used by the stands and a box used by
 * the workshop are one buffer and one program, not two. Nothing here is
 * disposed: the set is small, fixed, and lives as long as the page.
 */

export const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  plane: new THREE.PlaneGeometry(1, 1),
  quad: new THREE.PlaneGeometry(1, 1, 1, 1),
  sphere: new THREE.SphereGeometry(0.5, 16, 12),
  cylinder: new THREE.CylinderGeometry(0.5, 0.5, 1, 16),
  cone: new THREE.ConeGeometry(0.5, 1, 20, 1, true),
  torus: new THREE.TorusGeometry(0.5, 0.19, 10, 24),
}

type StandardSpec = {
  color: string
  roughness?: number
  metalness?: number
  emissive?: string
  emissiveIntensity?: number
}

const standardCache = new Map<string, THREE.MeshStandardMaterial>()

/** Matte and metal surfaces, deduplicated by their settings. */
export function standard(spec: StandardSpec): THREE.MeshStandardMaterial {
  const key = JSON.stringify(spec)
  let m = standardCache.get(key)
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color: new THREE.Color(spec.color),
      roughness: spec.roughness ?? 0.85,
      metalness: spec.metalness ?? 0,
      emissive: new THREE.Color(spec.emissive ?? '#000000'),
      emissiveIntensity: spec.emissiveIntensity ?? 1,
    })
    standardCache.set(key, m)
  }
  return m
}

const glowCache = new Map<string, THREE.SpriteMaterial>()

/**
 * Stand-in for bloom: an additive halo billboard on the light sources
 * themselves. A real bloom pass would light the whole frame for one effect;
 * this costs one transparent quad per lamp.
 */
export function glow(color: string, opacity = 0.5): THREE.SpriteMaterial {
  const key = `${color}|${opacity}`
  let m = glowCache.get(key)
  if (!m) {
    m = new THREE.SpriteMaterial({
      map: haloTexture(),
      color: new THREE.Color(color),
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    glowCache.set(key, m)
  }
  return m
}

let halo: THREE.Texture | null = null

/** A soft radial falloff, drawn once at runtime — nothing downloaded. */
function haloTexture(): THREE.Texture {
  if (halo) return halo
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.35, 'rgba(255,255,255,0.34)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  halo = new THREE.CanvasTexture(canvas)
  halo.colorSpace = THREE.SRGBColorSpace
  return halo
}

/** Deterministic pseudo-random, so a scene looks the same on every load. */
export function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** Fills an InstancedMesh from a placement function. */
export function place(
  mesh: THREE.InstancedMesh,
  count: number,
  fn: (i: number, o: THREE.Object3D) => void,
) {
  const o = new THREE.Object3D()
  for (let i = 0; i < count; i++) {
    o.position.set(0, 0, 0)
    o.rotation.set(0, 0, 0)
    o.scale.set(1, 1, 1)
    fn(i, o)
    o.updateMatrix()
    mesh.setMatrixAt(i, o.matrix)
  }
  mesh.instanceMatrix.needsUpdate = true
}
