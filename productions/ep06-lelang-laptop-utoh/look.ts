import {
  GRADE_PRESETS,
  LIGHTS,
  POST_HYBRID_25D,
  indoorLight,
  type LightPreset,
  type PostParams,
  type Vec3,
} from '../../engine';

export const LOOK = { ground: '#4a433d' };
export const EP06_LIGHT_ID = 'ep06-warkop-noon';

const baseWarkop = indoorLight(LIGHTS.noon, 34, 42);

export const EP06_LIGHT: LightPreset = {
  ...baseWarkop,
  id: EP06_LIGHT_ID,
  fill: { color: '#fff3d6', intensity: 0.78 },
  ambient: { color: '#e6eef8', intensity: 0.68 },
  card: {
    ...baseWarkop.card,
    tint: [1.0, 0.99, 0.96],
    shadeFloor: 0.88,
  },
};

export const lightFor = (_id: string): LightPreset => EP06_LIGHT;

export type Practical = {
  name: string;
  position: Vec3;
  color: string;
  intensity: number;
  distance: number;
  decay: number;
};

export const PRACTICALS: readonly Practical[] = [
  {
    name: 'EP06_WarkopCenterBounce',
    position: [-0.8, 1.85, 0.65],
    color: '#fff6e3',
    intensity: 0.8,
    distance: 6.0,
    decay: 1.6,
  },
  {
    name: 'EP06_CounterWarm',
    position: [0.1, 2.05, -1.65],
    color: '#ffe8bd',
    intensity: 0.72,
    distance: 5.5,
    decay: 1.6,
  },
];

/** Basis POST_HYBRID_25D (Look Bible download.mp4): garis ink dunia 3D halus, karakter 2.5D pop. */
export const POST: PostParams = {
  ...POST_HYBRID_25D,
  bloom: { ...POST_HYBRID_25D.bloom, strength: POST_HYBRID_25D.bloom.strength * 0.7 },
};

export function postFor(blur: number, focus: number): PostParams {
  return {
    ...POST,
    ink: {
      ...POST.ink,
      fogColor: EP06_LIGHT.fog.color,
      fogNear: EP06_LIGHT.fog.near,
      fogFar: EP06_LIGHT.fog.far,
    },
    blur,
    focus,
    grade: GRADE_PRESETS.noon,
  };
}
