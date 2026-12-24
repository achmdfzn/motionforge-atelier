import {
  GRADE_PRESETS,
  LIGHTS,
  POST_HYBRID_25D,
  indoorLight,
  type GradeParams,
  type LightPreset,
  type PostParams,
  type Vec3,
} from '../../engine';

/**
 * Milik agent light-colorist (standar Atelier v4.0 — 2.5D Volumetric 360° + Soft-Lit Matte 3D Polish).
 * Pencahayaan interior lab siang hari konstan (`indoorLight(LIGHTS.noon)`) di seluruh 15 shot (SH001–SH015);
 * hanya target fokus & parameter thin-lens DOF hard-cut yang menyesuaikan bidang aksi per shot.
 */
export const LOOK = {
  ground: '#d9c59b',
} as const;

export const lightFor = (id: string = 'noon'): LightPreset => {
  const base = indoorLight((LIGHTS as Record<string, LightPreset>)[id] ?? LIGHTS.noon, 36, 46);
  return {
    ...base,
    key: { ...base.key, azimuth: 36, elevation: 46 },
    tone: { ...base.tone, localLight: 1.0 },
    card: { ...base.card, castShadow: true },
    shadow: { ...base.shadow, radius: 3.0 },
  };
};

/** Cahaya siang interior lab konstan untuk seluruh 15 shot (`SH001`–`SH015`). */
export const LIGHT: LightPreset = lightFor('noon');

/** Color grade siang hari bersih sesuai `SPEC.md` §6.2 & `06-visual-style-bible.md`. */
export const GRADE: GradeParams = GRADE_PRESETS.noon;

/** Post-processing hybrid 2.5D v4.0: outline dunia tipis 1.6 px, NOINK cast pop, bloom HDR > 1.0, shallow DOF. */
export const POST: PostParams = {
  ...POST_HYBRID_25D,
  grade: GRADE,
};

/** Parameter thin-lens DOF default (`POST_HYBRID_25D` @ 1080×1920). */
export const DOF_PARAMS = {
  blur: 0.42,
  aperture: 0.42,
  focusWidth: 0.42,
  nearScale: 1.6,
} as const;

/** Kekuatan blur DOF per shot (konstan `0.42`, diperbarui hanya pada hard cut bersama target fokus). */
export const DOF: Record<string, number> = {
  SH001: DOF_PARAMS.blur,
  SH002: DOF_PARAMS.blur,
  SH003: DOF_PARAMS.blur,
  SH004: DOF_PARAMS.blur,
  SH005: DOF_PARAMS.blur,
  SH006: DOF_PARAMS.blur,
  SH007: DOF_PARAMS.blur,
  SH008: DOF_PARAMS.blur,
  SH009: DOF_PARAMS.blur,
  SH010: DOF_PARAMS.blur,
  SH011: DOF_PARAMS.blur,
  SH012: DOF_PARAMS.blur,
  SH013: DOF_PARAMS.blur,
  SH014: DOF_PARAMS.blur,
  SH015: DOF_PARAMS.blur,
};

/** Titik fokus dunia (meter) per shot untuk `viewAxisFocus(pose.pos, pose.look, dofTargetForShot(shot.id, pose.look))`. */
export const DOF_TARGETS: Record<string, Vec3> = {
  SH001: [2.15, 1.18, -2.10],
  SH002: [0.65, 1.25, -0.60],
  SH003: [0.42, 1.25, -0.65],
  SH004: [2.25, 1.22, -1.45],
  SH005: [1.85, 1.18, -2.05],
  SH006: [2.55, 1.28, -1.60],
  SH007: [2.20, 1.18, -2.10],
  SH008: [2.55, 0.88, -2.44],
  SH009: [2.05, 1.24, -1.95],
  SH010: [2.55, 0.92, -2.44],
  SH011: [2.15, 1.18, -2.10],
  SH012: [2.05, 1.25, -1.95],
  SH013: [2.75, 0.764, -2.35],
  SH014: [-0.70, 1.28, -0.25],
  SH015: [2.15, 1.18, -2.10],
};

/** Alias kompatibel dengan pola `Production.tsx` studio (`DOF_TARGET[shot.id]`). */
export const DOF_TARGET: Record<string, Vec3> = DOF_TARGETS;

export function dofTargetForShot(shotId: string, fallback: Vec3 = [2.15, 1.18, -2.10]): Vec3 {
  return DOF_TARGETS[shotId] ?? fallback;
}

/** Parameter post per shot: sinkronkan kabut tinta, DOF, dan preset grade siang lab. */
export function postFor(
  lightId: string = 'noon',
  blur: number = DOF_PARAMS.blur,
  focus: number = POST.focus,
  nearScale: number = DOF_PARAMS.nearScale,
): PostParams {
  const light = lightFor(lightId);
  const grade = (GRADE_PRESETS as Record<string, GradeParams>)[lightId] ?? GRADE;
  return {
    ...POST,
    ink: {
      ...POST.ink,
      fogColor: light.fog.color,
      fogNear: light.fog.near,
      fogFar: light.fog.far,
    },
    blur,
    nearScale,
    focus,
    grade,
  };
}
