import type { ComponentType } from 'react'
import Ciel from '../three/scenes/Ciel'
import Tribunes from '../three/scenes/Tribunes'
import Terrain from '../three/scenes/Terrain'
import Atelier from '../three/scenes/Atelier'
import Maille from '../three/scenes/Maille'
import Collection from '../three/scenes/Collection'

export type Vec3 = [number, number, number]

export type CameraKeyframe = {
  position: Vec3
  lookAt: Vec3
}

export type SceneProps = {
  /** 0 → 1 across this scene's own range. Lets a scene animate with the camera. */
  local: number
  /** Global journey progress, for effects that need absolute position. */
  progress: number
  /**
   * 1 while the camera is inside this scene, easing to 0 across the margin
   * either side. Scenes scale their own lights by it, which is what makes the
   * lighting cross-fade rather than switch at a hand-over.
   */
  presence: number
}

/** What an author writes when adding a scene. */
export type SceneInput = {
  id: string
  label: string
  lines: [string, string]
  /** Relative scroll length. Two scenes of weight 1 and 2 split the rail 1:2. */
  weight?: number
  /** Vertical field of view, in degrees. Wide outdoors, long for macro. */
  fov: number
  cameraKeyframes: CameraKeyframe[]
  component: ComponentType<SceneProps>
}

/** What the runtime consumes: the input plus its resolved place on the rail. */
export type Scene = Required<Omit<SceneInput, 'weight'>> & {
  weight: number
  index: number
  /** Normalised journey range, derived from the weights below. */
  range: [number, number]
  /** Indices into RAIL.positions that this scene owns, first and last. */
  rail: [number, number]
}

/*
 * The journey, in order. The camera never teleports: each scene's first
 * keyframe continues from where the previous one ended, so the rail reads as
 * one unbroken flight from the night sky over Kinshasa down into the fabric
 * itself and back out into the showroom.
 *
 * Adding, removing or reordering a scene means editing this array and nothing
 * else — ranges, the camera curve, the overlay and the progress indicator are
 * all derived from it.
 */
const INPUT: SceneInput[] = [
  {
    id: 'ciel',
    label: 'Kinshasa',
    lines: ['Une ville qui ne dort pas, un fleuve, un ciel bas.', 'Le voyage commence au-dessus des toits.'],
    fov: 62,
    weight: 1,
    cameraKeyframes: [
      { position: [0, 92, 130], lookAt: [0, 66, 40] },
      { position: [8, 74, 74], lookAt: [0, 44, -10] },
      { position: [4, 56, 26], lookAt: [0, 30, -60] },
    ],
    component: Ciel,
  },
  {
    id: 'tribunes',
    label: 'Tribunes',
    lines: ['Vingt mille voix, une seule couleur.', "L'enceinte se referme autour du terrain."],
    fov: 55,
    weight: 1,
    cameraKeyframes: [
      { position: [4, 56, 26], lookAt: [0, 30, -60] },
      { position: [-14, 34, -12], lookAt: [6, 18, -70] },
      { position: [-6, 18, -48], lookAt: [2, 8, -110] },
    ],
    component: Tribunes,
  },
  {
    id: 'terrain',
    label: 'Terrain',
    lines: ['Rase-motte sur la pelouse, lignes blanches.', 'Les projecteurs rasent la surface.'],
    fov: 48,
    weight: 1,
    cameraKeyframes: [
      { position: [-6, 18, -48], lookAt: [2, 8, -110] },
      { position: [2, 4.2, -86], lookAt: [-2, 2.6, -140] },
      { position: [-2, 2.8, -124], lookAt: [0, 3.4, -178] },
    ],
    component: Terrain,
  },
  {
    id: 'atelier',
    label: 'Atelier',
    lines: ['Entrée par la vitre, presse tiède, odeur de vinyle.', 'Les numéros se posent un par un.'],
    fov: 44,
    weight: 1,
    cameraKeyframes: [
      { position: [-2, 2.8, -124], lookAt: [0, 3.4, -178] },
      { position: [0.6, 3.2, -166], lookAt: [-1.2, 3.0, -206] },
      { position: [-0.8, 2.6, -196], lookAt: [0, 2.4, -232] },
    ],
    component: Atelier,
  },
  {
    id: 'maille',
    label: 'Maille',
    lines: ['Plongée dans la trame, à quelques millimètres.', 'Chaque fibre porte la lumière autrement.'],
    fov: 30,
    weight: 1.2,
    cameraKeyframes: [
      { position: [-0.8, 2.6, -196], lookAt: [0, 2.4, -232] },
      { position: [0, 2.1, -224], lookAt: [0, 2.0, -252] },
      { position: [0, 1.94, -244], lookAt: [0, 1.9, -268] },
    ],
    component: Maille,
  },
  {
    id: 'collection',
    label: 'Collection',
    lines: ['Sortie côté vitrine, à la première lumière.', 'Les pièces attendent, alignées.'],
    fov: 52,
    weight: 1,
    cameraKeyframes: [
      { position: [0, 1.94, -244], lookAt: [0, 1.9, -268] },
      { position: [6, 3.6, -276], lookAt: [-4, 2.6, -304] },
      { position: [-2, 4.4, -312], lookAt: [0, 3.0, -352] },
    ],
    component: Collection,
  },
]

type Resolved = { scenes: Scene[]; positions: Vec3[]; targets: Vec3[] }

const sameVec = (a: Vec3, b: Vec3) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2]

/**
 * Derives everything the runtime needs from INPUT.
 *
 * Scenes are authored so each one restates the previous scene's last keyframe,
 * which makes the hand-over explicit when reading the config. Those repeats are
 * dropped here: a Catmull-Rom curve through duplicated points has zero-length
 * segments, which stall the camera and can produce NaN under centripetal
 * parameterisation.
 */
function resolve(input: SceneInput[]): Resolved {
  const weights = input.map((s) => s.weight ?? 1)
  const total = weights.reduce((a, b) => a + b, 0)

  const positions: Vec3[] = []
  const targets: Vec3[] = []
  let acc = 0

  const scenes = input.map((scene, index) => {
    const start = acc / total
    acc += weights[index]
    const end = acc / total

    const first = Math.max(0, positions.length - 1)
    scene.cameraKeyframes.forEach((k, i) => {
      const previous = positions[positions.length - 1]
      // The junction keyframe is already on the rail — don't add it twice.
      if (i === 0 && previous && sameVec(previous, k.position)) return
      positions.push(k.position)
      targets.push(k.lookAt)
    })

    return {
      ...scene,
      weight: weights[index],
      index,
      range: [start, end] as [number, number],
      rail: [first, positions.length - 1] as [number, number],
    }
  })

  return { scenes, positions, targets }
}

const RESOLVED = resolve(INPUT)

export const SCENES: Scene[] = RESOLVED.scenes

/** Every keyframe, end to end, junctions counted once — the camera rail. */
export const RAIL = {
  positions: RESOLVED.positions,
  targets: RESOLVED.targets,
}

/**
 * Maps journey progress onto a position along the rail.
 *
 * Going through each scene's own rail slice — rather than spreading progress
 * evenly over every keyframe — is what makes `weight` mean something: a scene
 * given more scroll also gets more of the curve.
 */
export function railAt(progress: number) {
  const { scene, local } = sceneAt(progress)
  const [from, to] = scene.rail
  const span = RAIL.positions.length - 1
  return (from + (to - from) * local) / span
}

/** Which scene owns a given progress value, and how far into it we are. */
export function sceneAt(progress: number) {
  const p = Math.min(0.999999, Math.max(0, progress))
  const scene = SCENES.find((s) => p >= s.range[0] && p < s.range[1]) ?? SCENES[SCENES.length - 1]
  const [start, end] = scene.range
  return { scene, local: (p - start) / (end - start) }
}

/** Field of view eased between neighbouring scenes so focal length breathes. */
export function fovAt(progress: number) {
  const { scene, local } = sceneAt(progress)
  const next = SCENES[Math.min(SCENES.length - 1, scene.index + 1)]
  const prev = SCENES[Math.max(0, scene.index - 1)]
  // Blend across the last and first fifth of a scene, hold in the middle.
  if (local < 0.2) return lerp(prev.fov, scene.fov, smooth(local / 0.2))
  if (local > 0.8) return lerp(scene.fov, next.fov, smooth((local - 0.8) / 0.2))
  return scene.fov
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const smooth = (t: number) => t * t * (3 - 2 * t)
export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

/** Total scroll length of the journey, in viewport heights. */
export const JOURNEY_VH = SCENES.reduce((n, s) => n + s.weight, 0) * 100
