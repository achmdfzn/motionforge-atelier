import {
  ACTOR_H,
  ACTOR_SOLE_Y,
  ACTOR_W,
  actorHandPoint,
  actorHandWorldPos,
  blinkLidAt,
  computeBillboardTiltX,
  computeWalkState,
  resolve25DView,
  sampleCamera,
  springPop,
  strikeEnvelope,
  talkGated,
  type ActorPose,
  type ActorView,
  type ArmPose,
  type CastPresetId,
  type CatPose,
  type CatPresetId,
  type CharacterSpec,
  type HandRig,
  type TalkSample,
  type Vec3,
} from '../../engine';
import { KAMPUS_SET_SPOTS, WALK_CORRIDORS, resolveDeskPropState, type HandPropAnchors } from './set';
import { CAMS, CUP_TIP_FRAME, NOTE_SLAP_FRAME, THUMB_CAM } from './shots';
import { FPS, NONVERBAL, SHOT_FRAMES, TOTAL_FRAMES, rmsAt, wordsOf, type SpokenSpeaker, type VoiceSpeaker } from './words';

export type HumanActorId = SpokenSpeaker;

export type Actor = {
  id: HumanActorId;
  preset: CastPresetId;
  overrides?: Partial<CharacterSpec>;
  base: Vec3;
  worldYaw: number;
  facing: number;
  height: number;
  groundY: number;
};

export type CatActor = {
  id: 'abu';
  preset: CatPresetId;
  base: Vec3;
  worldYaw: number;
  facing: number;
  height: number;
  groundY: number;
};

/**
 * Milik agent character-animator (Milestone M2d — Atelier v4.0 2.5D Volumetric 360°).
 * - 4 aktor eksklusif: `bangUtoh` (1.96 m), `arya` (1.96 m), `rara` (1.90 m), `abu` (0.56 m @ `groundY: 0.760`).
 * - `NO_DEFAULT_PROP`: `leftProp: 'none'`, `rightProp: 'none'` di seluruh 2700 frame.
 * - Seluruh gerak XZ memakai `computeWalkState()` (`gait: 'planted'`); nol geser XZ saat `stance: 'stand'`.
 * - `SH004` (`f477–f600`): `bangUtoh` diam di `[1.55, 0, -1.05]` dengan putaran kontinu `yawDeg ∈ [-45°, +55°]` (`rig360` + `uReliefMap`).
 * - `SH015` (`f2699`) === `SH001` (`f0`) loop mulus identik (posisi, `yawDeg`, ekspresi, mata terbuka).
 */
export const ACTORS: Actor[] = [
  {
    id: 'bangUtoh',
    preset: 'bangUtoh',
    base: KAMPUS_SET_SPOTS.bangUtohHold,
    worldYaw: -65,
    facing: -0.35,
    height: 1.96,
    groundY: 0,
  },
  {
    id: 'arya',
    preset: 'arya',
    base: KAMPUS_SET_SPOTS.aryaHold,
    worldYaw: 47,
    facing: 0.65,
    height: 1.96,
    groundY: 0,
  },
  {
    id: 'rara',
    preset: 'rara',
    base: KAMPUS_SET_SPOTS.rara,
    worldYaw: 70,
    facing: 0.65,
    height: 1.9,
    groundY: 0,
  },
];

export const ABU_ACTOR: CatActor = {
  id: 'abu',
  preset: 'abu',
  base: KAMPUS_SET_SPOTS.catDesk,
  worldYaw: 22,
  facing: 0.32,
  height: 0.56,
  groundY: 0.76,
};

export const CAT_ACTOR = ABU_ACTOR;

const UTOH_WORDS = wordsOf('bangUtoh');
const ARYA_WORDS = wordsOf('arya');
const RARA_WORDS = wordsOf('rara');
const ABU_EVENTS = NONVERBAL.filter((e) => e.speaker === 'abu');

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth01 = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};

function lerpVec3(a: Vec3, b: Vec3, tRaw: number): Vec3 {
  const t = clamp01(tRaw);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function wrapDeg180(deg: number): number {
  return ((((deg + 180) % 360) + 360) % 360) - 180;
}

function lerpDeg(aDeg: number, bDeg: number, tRaw: number): number {
  const t = clamp01(tRaw);
  const diff = wrapDeg180(bDeg - aDeg);
  return wrapDeg180(aDeg + diff * t);
}

function viewFromYawDeg(yawDeg: number): { view: ActorView; facing: number } {
  const rad = (wrapDeg180(yawDeg) * Math.PI) / 180;
  const absDeg = (Math.abs(rad) * 180) / Math.PI;
  const sideSin = Math.sin(rad);
  const sign = sideSin >= 0 ? 1 : -1;
  const view: ActorView =
    absDeg < 32
      ? 'front'
      : absDeg < 72
        ? 'threeQuarter'
        : absDeg < 112
          ? 'side'
          : absDeg < 148
            ? 'backThreeQuarter'
            : 'back';
  const facing = absDeg < 32 ? sideSin * 0.8 : Math.min(0.95, 0.25 + Math.abs(sideSin) * 0.7) * sign;
  return { view, facing };
}

/** Kedip 4-frame aman: tidak pernah menutup mata di `f0` maupun `f2695..f2699` demi loop bersih. */
function safeBlinkAt(frame: number, seed: number, swapFrames: number[]): number {
  const f = Math.round(frame);
  if (f <= 0 || f >= TOTAL_FRAMES - 5) return 0;
  // Cegah kedip baru mulai tepat sebelum zona loop akhir sehingga tidak terpotong di f2695.
  if (f >= TOTAL_FRAMES - 8 && blinkLidAt(TOTAL_FRAMES - 5, seed, FPS, swapFrames) > 0) {
    return 0;
  }
  return blinkLidAt(f, seed, FPS, swapFrames);
}

// =============================================================================
// Lintasan XZ Terpisah per Koridor (`WALK_CORRIDORS`, zero drift saat stand)
// =============================================================================

const UTOH_WP = WALK_CORRIDORS.bangUtoh.waypoints;
const ARYA_WP = WALK_CORRIDORS.arya.waypoints;

function bangUtohShotPos(shotStart: number, frame: number): Vec3 {
  const f = Math.max(shotStart, frame);
  if (shotStart === SHOT_FRAMES.SH001.from) {
    return UTOH_WP.hold;
  }
  if (shotStart === SHOT_FRAMES.SH002.from) {
    // [0.10, 0, -0.35] -> [0.95, 0, -0.75] (f102..f272)
    if (f <= 102) return UTOH_WP.entry;
    if (f >= 272) return UTOH_WP.midAisle;
    return lerpVec3(UTOH_WP.entry, UTOH_WP.midAisle, (f - 102) / (272 - 102));
  }
  if (shotStart === SHOT_FRAMES.SH003.from) {
    // [0.95, 0, -0.75] -> [1.55, 0, -1.05] (f288..f400)
    if (f <= 288) return UTOH_WP.midAisle;
    if (f >= 400) return UTOH_WP.orbitAnchor;
    return lerpVec3(UTOH_WP.midAisle, UTOH_WP.orbitAnchor, (f - 288) / (400 - 288));
  }
  if (shotStart === SHOT_FRAMES.SH004.from) {
    // Stationary orbit f477..f600 di [1.55, 0, -1.05]; walk f601..f702 -> hold [2.55, 0, -1.60] -> step-in [3.00, 0, -1.80]
    if (f <= 601) return UTOH_WP.orbitAnchor;
    if (f < 672) return lerpVec3(UTOH_WP.orbitAnchor, UTOH_WP.hold, (f - 601) / (672 - 601));
    if (f < 702) return lerpVec3(UTOH_WP.hold, UTOH_WP.stepIn, (f - 672) / (702 - 672));
    return UTOH_WP.stepIn;
  }
  if (shotStart === SHOT_FRAMES.SH005.from) {
    // [3.00, 0, -1.80] drop f703..f709 -> step back [2.55, 0, -1.60] (f710..f740)
    if (f <= 710) return UTOH_WP.stepIn;
    if (f >= 740) return UTOH_WP.hold;
    return lerpVec3(UTOH_WP.stepIn, UTOH_WP.hold, (f - 710) / (740 - 710));
  }
  if (shotStart === SHOT_FRAMES.SH006.from) {
    // [3.00, 0, -1.80] pickup f826..f850 -> [2.55, 0, -1.60] (f850..f880) -> hold f880..f997 -> step-in [3.00, 0, -1.80] (f997..f1011)
    if (f <= 850) return UTOH_WP.stepIn;
    if (f < 880) return lerpVec3(UTOH_WP.stepIn, UTOH_WP.hold, (f - 850) / (880 - 850));
    if (f <= 997) return UTOH_WP.hold;
    if (f < 1011) return lerpVec3(UTOH_WP.hold, UTOH_WP.stepIn, (f - 997) / (1011 - 997));
    return UTOH_WP.stepIn;
  }
  if (shotStart === SHOT_FRAMES.SH007.from) {
    // [3.00, 0, -1.80] set-down f1012..f1024 -> step back [2.55, 0, -1.60] (f1025..f1055)
    if (f <= 1025) return UTOH_WP.stepIn;
    if (f >= 1055) return UTOH_WP.hold;
    return lerpVec3(UTOH_WP.stepIn, UTOH_WP.hold, (f - 1025) / (1055 - 1025));
  }
  if (shotStart === SHOT_FRAMES.SH014.from) {
    // [3.00, 0, -1.80] grab kardus f2319..f2334 -> step back [2.55, 0, -1.60] (f2335..f2375)
    if (f <= 2335) return UTOH_WP.stepIn;
    if (f >= 2375) return UTOH_WP.hold;
    return lerpVec3(UTOH_WP.stepIn, UTOH_WP.hold, (f - 2335) / (2375 - 2335));
  }
  return UTOH_WP.hold;
}

function aryaShotPos(shotStart: number, frame: number): Vec3 {
  const f = Math.max(shotStart, frame);
  if (shotStart === SHOT_FRAMES.SH002.from) {
    return ARYA_WP.entry;
  }
  if (shotStart === SHOT_FRAMES.SH003.from) {
    // [-0.82, 0, -1.85] -> [-0.20, 0, -1.95] (f288..f438)
    if (f <= 288) return ARYA_WP.entry;
    if (f >= 438) return ARYA_WP.midLeft;
    return lerpVec3(ARYA_WP.entry, ARYA_WP.midLeft, (f - 288) / (438 - 288));
  }
  if (shotStart === SHOT_FRAMES.SH004.from) {
    // [-0.20, 0, -1.95] -> [0.40, 0, -2.15] (f477..f630)
    if (f <= 477) return ARYA_WP.midLeft;
    if (f >= 630) return ARYA_WP.midCenter;
    return lerpVec3(ARYA_WP.midLeft, ARYA_WP.midCenter, (f - 477) / (630 - 477));
  }
  if (shotStart === SHOT_FRAMES.SH005.from) {
    // [0.40, 0, -2.15] -> [0.95, 0, -2.35] (f703..f765)
    if (f <= 703) return ARYA_WP.midCenter;
    if (f >= 765) return ARYA_WP.boardWatch;
    return lerpVec3(ARYA_WP.midCenter, ARYA_WP.boardWatch, (f - 703) / (765 - 703));
  }
  if (shotStart === SHOT_FRAMES.SH006.from) {
    // [0.95, 0, -2.35] menghadap papan f826..f978 -> jalan [1.45, 0, -2.35] (f979..f1011)
    if (f <= 979) return ARYA_WP.boardWatch;
    if (f >= 1011) return ARYA_WP.hold;
    return lerpVec3(ARYA_WP.boardWatch, ARYA_WP.hold, (f - 979) / (1011 - 979));
  }
  if (shotStart === SHOT_FRAMES.SH012.from) {
    // [1.45, 0, -2.35] -> step-in [1.72, 0, -2.15] (f2238..f2258)
    if (f <= 2238) return ARYA_WP.hold;
    if (f >= 2258) return ARYA_WP.stepIn;
    return lerpVec3(ARYA_WP.hold, ARYA_WP.stepIn, (f - 2238) / (2258 - 2238));
  }
  if (shotStart === SHOT_FRAMES.SH013.from) {
    // [1.72, 0, -2.15] slap f2259..f2267 -> step back [1.45, 0, -2.35] (f2268..f2295)
    if (f <= 2268) return ARYA_WP.stepIn;
    if (f >= 2295) return ARYA_WP.hold;
    return lerpVec3(ARYA_WP.stepIn, ARYA_WP.hold, (f - 2268) / (2295 - 2268));
  }
  if (shotStart === SHOT_FRAMES.SH014.from) {
    // [1.45, 0, -2.35] -> step-in [1.72, 0, -2.15] (f2493..f2508)
    if (f <= 2493) return ARYA_WP.hold;
    if (f >= 2508) return ARYA_WP.stepIn;
    return lerpVec3(ARYA_WP.hold, ARYA_WP.stepIn, (f - 2493) / (2508 - 2493));
  }
  if (shotStart === SHOT_FRAMES.SH015.from) {
    // [1.72, 0, -2.15] angkat nota f2509..f2519 -> step back [1.45, 0, -2.35] (f2520..f2550)
    if (f <= 2520) return ARYA_WP.stepIn;
    if (f >= 2550) return ARYA_WP.hold;
    return lerpVec3(ARYA_WP.stepIn, ARYA_WP.hold, (f - 2520) / (2550 - 2520));
  }
  return ARYA_WP.hold;
}

function shotBoundsAt(frame: number): { id: keyof typeof SHOT_FRAMES; from: number; to: number } {
  const f = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.floor(frame)));
  for (const id of Object.keys(SHOT_FRAMES) as (keyof typeof SHOT_FRAMES)[]) {
    const b = SHOT_FRAMES[id];
    if (f >= b.from && f < b.to) return { id, from: b.from, to: b.to };
  }
  return { id: 'SH015', ...SHOT_FRAMES.SH015 };
}

export function bangUtohPosAt(frame: number): Vec3 {
  const s = shotBoundsAt(frame);
  return bangUtohShotPos(s.from, Math.floor(frame));
}

export function aryaPosAt(frame: number): Vec3 {
  const s = shotBoundsAt(frame);
  return aryaShotPos(s.from, Math.floor(frame));
}

export function raraPosAt(_frame: number): Vec3 {
  return KAMPUS_SET_SPOTS.rara;
}

export function abuPosAt(_frame: number): Vec3 {
  return KAMPUS_SET_SPOTS.catDesk;
}

/** Posisi dunia tiap aktor pada `frame` (`0..2699`). */
export function actorPositionAt(actorId: VoiceSpeaker, frame: number): Vec3 {
  if (actorId === 'bangUtoh') return bangUtohPosAt(frame);
  if (actorId === 'arya') return aryaPosAt(frame);
  if (actorId === 'rara') return raraPosAt(frame);
  return abuPosAt(frame);
}

// =============================================================================
// Pose & Ekspresi per Karakter (`ActorPose` & `CatPose`)
// =============================================================================

const UTOH_SWAP_FRAMES = [
  29, 70, 118, 168, 272, 362, 422, 502, 552, 612, 680, 718, 870, 958, 996, 1130, 1192, 1310, 1376, 1482, 1512, 1608, 1666,
  1860, 1914, 1962, 2018, 2191, 2319, 2509,
];
const ARYA_SWAP_FRAMES = [42, 140, 320, 524, 645, 795, 868, 1090, 1185, 1244, 1463, 1554, 1584, 1620, 1918, 2191, 2390, 2595];
const RARA_SWAP_FRAMES = [60, 248, 360, 460, 1020, 1340, 1838, 1892, 2380, 2460];
const ABU_SWAP_FRAMES = [79, 705, 890, 1024, 1302, 1482, 1645, 1914, 2028, 2585];

// =============================================================================
// Solver 2.5D Kardus & Gelas Kopi Bebas Clipping (`computeHeldKardusState` & `SH006`–`SH007`)
// =============================================================================

const BANG_UTOH_H = 1.96;
const BANG_UTOH_HEAD_H = 236;
const BANG_UTOH_TORSO_H = 228;
const BANG_UTOH_BASE_HIP_Y = 192 + BANG_UTOH_HEAD_H - 6 + BANG_UTOH_TORSO_H - 12; // 638 px
const KARDUS_HALF_W = 0.17;
const KARDUS_HALF_D = 0.12;
const KARDUS_HAND_PAD = 0.018;
const KARDUS_GRIP_LOCAL_X = KARDUS_HALF_W + KARDUS_HAND_PAD; // 0.188 m
const KARDUS_GRIP_Y_OFFSET = 0.218; // 0.735 + 0.218 = 0.953 m (sisi atas dinding kardus, memproyeksikan >= 0.882 m di semua frame)

function bangUtohHipAndLean(pose: Pick<ActorPose, 'stance' | 'walkPhase' | 'strideBlend' | 'lean' | 'face' | 'yawDeg'>): {
  hipY: number;
  leanDeg: number;
} {
  const stance = pose.stance ?? 'stand';
  const isWalk = stance === 'walk';
  const ph = (pose.walkPhase ?? 0) * Math.PI * 2;
  const strideBlend = isWalk ? Math.max(0, Math.min(1, pose.strideBlend ?? 1)) : 0;
  const bob = isWalk ? (Math.sin(ph * 2) * 18 - 4) * strideBlend : 0;
  const hipY = BANG_UTOH_BASE_HIP_Y + bob;
  const yawRad = ((pose.yawDeg ?? 0) * Math.PI) / 180;
  const leanDeg =
    pose.lean !== undefined
      ? pose.lean
      : isWalk
        ? Math.sin(yawRad) * (6.2 + 2.8 * Math.cos(ph * 2)) * strideBlend
        : pose.face === 'shock'
          ? -4.5
          : 1.2 * Math.cos(yawRad);
  return { hipY, leanDeg };
}

function projectWorldToPreLeanCanvas(
  worldPt: Vec3,
  actorPos: Vec3,
  camPos: Vec3,
  height: number,
  hipY: number,
  leanDeg: number,
): { x: number; y: number } {
  const billboardYaw = Math.atan2(camPos[0] - actorPos[0], camPos[2] - actorPos[2]);
  const toCamX = Math.sin(billboardYaw);
  const toCamZ = Math.cos(billboardYaw);
  const rightCamX = Math.cos(billboardYaw);
  const rightCamZ = -Math.sin(billboardYaw);
  const tiltX = computeBillboardTiltX(actorPos, camPos, height);
  const cosT = Math.cos(tiltX);
  const sinT = Math.sin(tiltX);

  // Normal bidang datar `<ActorBillboard />` pada elevasi kaki `actorPos`: [toCamX * cosT, -sinT, toCamZ * cosT]
  const nx = toCamX * cosT;
  const ny = -sinT;
  const nz = toCamZ * cosT;

  const dxRay = worldPt[0] - camPos[0];
  const dyRay = worldPt[1] - camPos[1];
  const dzRay = worldPt[2] - camPos[2];
  const denom = dxRay * nx + dyRay * ny + dzRay * nz;
  const num = (actorPos[0] - camPos[0]) * nx + (actorPos[1] - camPos[1]) * ny + (actorPos[2] - camPos[2]) * nz;
  const t = Math.abs(denom) > 1e-6 ? num / denom : 1;

  const qx = camPos[0] + dxRay * t;
  const qy = camPos[1] + dyRay * t;
  const qz = camPos[2] + dzRay * t;

  const relX = qx - actorPos[0];
  const relY = qy - actorPos[1];
  const relZ = qz - actorPos[2];

  const lx = relX * rightCamX + relZ * rightCamZ;
  const lz = relX * toCamX + relZ * toCamZ;
  const ly0 = relY * cosT + lz * sinT;

  const px = ACTOR_W / 2 + (lx / height) * ACTOR_H;
  const py = ACTOR_SOLE_Y - (ly0 / height) * ACTOR_H;

  // Balikkan rotasi `lean` sekitar (CX = 350, hipY) karena `HandRig.reach` dievaluasi sebelum `lean` di `nusantara.ts`
  const a = (leanDeg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const ox = px - ACTOR_W / 2;
  const oy = py - hipY;
  return {
    x: ACTOR_W / 2 + ox * c + oy * s,
    y: hipY - ox * s + oy * c,
  };
}

export type HeldKardusOptions = {
  /** Elevasi alas kardus dunia (m). Default `0.735` (atau `0.765` di dekat `KP2_LectDesk` saat menghadap meja). */
  boxBottomY?: number;
  /** Offset tinggi titik pegang tangan di dinding luar kiri/kanan kardus (m). Default `0.178`. */
  gripYOffset?: number;
  /** Batas minimum Z dunia untuk tepi kardus saat dekat `KP2_LectDesk` (default `-2.18`). */
  minDeskZ?: number;
};

export type HeldKardusState = {
  position: Vec3;
  rotation: Vec3;
  worldYaw: number;
  billboardYaw: number;
  yawRad: number;
  signedDepth: number;
  minCornerSignedDepth: number;
  maxCornerSignedDepth: number;
  halfDepthProj: number;
  boxBottomY: number;
  minZ: number;
  leftGripWorld: Vec3;
  rightGripWorld: Vec3;
  leftHand: HandRig;
  rightHand: HandRig;
};

/**
 * Solver bersama pegangan kardus (`OpenKardusMie3D` / `KardusMie3D`) bebas clipping untuk `heldPropAnchorsFor` dan `Thumbnail.tsx`:
 * - Menyelaraskan rotasi Y penuh `worldYaw = billboardYaw + yawRad`.
 * - Menjaga jarak bersih bidang `<ActorBillboard />` (`|signedDepth| >= halfDepthProj + 0.030 m`) dan jarak `KP2_LectDesk`.
 * - Memproyeksikan titik pegang dinding luar (`±0.188 m`) via sinar kamera ke kanvas (pra-`lean`, tanpa `front: true`).
 */
export function computeHeldKardusState(
  actorPos: Vec3,
  pose: Pick<ActorPose, 'stance' | 'walkPhase' | 'strideBlend' | 'lean' | 'face' | 'yawDeg'>,
  camPos: Vec3,
  height = BANG_UTOH_H,
  opts?: HeldKardusOptions,
): HeldKardusState {
  const billboardYaw = Math.atan2(camPos[0] - actorPos[0], camPos[2] - actorPos[2]);
  const yawRad = ((pose.yawDeg ?? 0) * Math.PI) / 180;
  const worldYaw = billboardYaw + yawRad;
  const toCamX = Math.sin(billboardYaw);
  const toCamZ = Math.cos(billboardYaw);
  const chestFwdX = Math.sin(worldYaw);
  const chestFwdZ = Math.cos(worldYaw);

  const cosYaw = Math.cos(yawRad);
  const halfDepthProj = KARDUS_HALF_W * Math.abs(Math.sin(yawRad)) + KARDUS_HALF_D * Math.abs(cosYaw);
  const minClear = halfDepthProj + 0.03;

  let cx = actorPos[0] + chestFwdX * 0.24;
  let cz = actorPos[2] + chestFwdZ * 0.24;
  let sDepth = (cx - actorPos[0]) * toCamX + (cz - actorPos[2]) * toCamZ;

  if (cosYaw >= 0) {
    if (sDepth < minClear) {
      const push = minClear - sDepth;
      cx += toCamX * push;
      cz += toCamZ * push;
      sDepth = minClear;
    }
  } else if (sDepth > -minClear) {
    const push = sDepth + minClear;
    cx -= toCamX * push;
    cz -= toCamZ * push;
    sDepth = -minClear;
  }

  const halfZWorld = KARDUS_HALF_W * Math.abs(Math.sin(worldYaw)) + KARDUS_HALF_D * Math.abs(Math.cos(worldYaw));
  const minDeskZ = opts?.minDeskZ ?? -2.18;
  let minZ = cz - halfZWorld;
  if (cx >= 1.85 && minZ < minDeskZ) {
    const dzPush = minDeskZ - minZ;
    cz += dzPush;
    minZ = cz - halfZWorld;
    sDepth = (cx - actorPos[0]) * toCamX + (cz - actorPos[2]) * toCamZ;
  }

  const boxBottomY = opts?.boxBottomY ?? 0.735;
  const gripY = boxBottomY + (opts?.gripYOffset ?? KARDUS_GRIP_Y_OFFSET);
  const boxRightX = Math.cos(worldYaw);
  const boxRightZ = -Math.sin(worldYaw);

  const leftGripWorld: Vec3 = [
    cx - boxRightX * KARDUS_GRIP_LOCAL_X,
    gripY,
    cz - boxRightZ * KARDUS_GRIP_LOCAL_X,
  ];
  const rightGripWorld: Vec3 = [
    cx + boxRightX * KARDUS_GRIP_LOCAL_X,
    gripY,
    cz + boxRightZ * KARDUS_GRIP_LOCAL_X,
  ];

  const { hipY, leanDeg } = bangUtohHipAndLean(pose);
  const leftReach = projectWorldToPreLeanCanvas(leftGripWorld, actorPos, camPos, height, hipY, leanDeg);
  const rightReach = projectWorldToPreLeanCanvas(rightGripWorld, actorPos, camPos, height, hipY, leanDeg);

  return {
    position: [cx, boxBottomY, cz],
    rotation: [0, worldYaw, 0],
    worldYaw,
    billboardYaw,
    yawRad,
    signedDepth: sDepth,
    minCornerSignedDepth: sDepth - halfDepthProj,
    maxCornerSignedDepth: sDepth + halfDepthProj,
    halfDepthProj,
    boxBottomY,
    minZ,
    leftGripWorld,
    rightGripWorld,
    leftHand: { reach: { x: leftReach.x, y: leftReach.y, t: 1 } },
    rightHand: { reach: { x: rightReach.x, y: rightReach.y, t: 1 } },
  };
}

function kardusBoxBottomForFrame(frame: number, pos: Vec3, yawRad: number): number {
  if (frame >= SHOT_FRAMES.SH004.from && frame < SHOT_FRAMES.SH004.to && pos[2] <= -1.5 && Math.cos(yawRad) < 0) {
    // Dekat KP2_LectDesk (f672..702, closed-held): naikkan alas kardus ke 0.765 m (puncak 1.018 m << dagu 1.090 m)
    const riseT = smooth01((frame - 662) / 14);
    return 0.735 + 0.03 * riseT;
  }
  return 0.735;
}

const CUP_CARRY_HAND_RIG: HandRig = { dx: 58, dy: 24 };
const CUP_DESK_TARGET: Vec3 = [2.8, 0.809, -2.32];

function bangUtohSh006WalkAndYaw(
  frame: number,
  camPos: Vec3,
): {
  pos: Vec3;
  walk: ReturnType<typeof computeWalkState>;
  yawDeg: number;
} {
  const pos = bangUtohShotPos(SHOT_FRAMES.SH006.from, frame);
  const walk = computeWalkState(
    (fr) => bangUtohShotPos(SHOT_FRAMES.SH006.from, fr),
    frame,
    BANG_UTOH_H,
    camPos,
    {
      fps: FPS,
      startFrame: SHOT_FRAMES.SH006.from,
      idleYawDeg: -65,
      leftArmOverride: 'cross',
      rightArmOverride: 'hold',
    },
  );
  let yawDeg = walk.yawDeg;
  if (frame <= 836) {
    yawDeg = -50;
  } else if (frame < 854) {
    yawDeg = lerpDeg(-50, walk.yawDeg, smooth01((frame - 836) / 18));
  } else if (frame >= 997) {
    const holdYaw = computeWalkState(
      (fr) => bangUtohShotPos(SHOT_FRAMES.SH006.from, fr),
      996,
      BANG_UTOH_H,
      camPos,
      {
        fps: FPS,
        startFrame: SHOT_FRAMES.SH006.from,
        idleYawDeg: -65,
        leftArmOverride: 'cross',
        rightArmOverride: 'hold',
      },
    ).yawDeg;
    yawDeg = lerpDeg(holdYaw, -75, smooth01((frame - 997) / 14));
  }
  return { pos, walk, yawDeg };
}

function bangUtohSipT(frame: number): number {
  if (frame < 958 || frame > 996) return 0;
  if (frame < 968) return smooth01((frame - 958) / 10);
  if (frame > 986) return 1 - smooth01((frame - 986) / 10);
  return 1;
}

function computeCupCarryPoseAt(
  frame: number,
  camPos: Vec3,
): {
  cupPos: Vec3;
  cupRot: Vec3;
  rightHand: HandRig;
  pos: Vec3;
  basePose: ActorPose;
} {
  const { pos, walk, yawDeg } = bangUtohSh006WalkAndYaw(frame, camPos);
  const vf = viewFromYawDeg(yawDeg);
  const basePose: ActorPose = {
    face: frame >= 996 ? 'nervous' : frame >= 958 ? 'happy' : 'smug',
    blink: 0,
    talk: 0,
    stance: walk.stance,
    gait: walk.gait,
    walkPhase: walk.walkPhase,
    strideBlend: walk.strideBlend,
    view: vf.view,
    facing: vf.facing,
    yawDeg,
    headYawDeg: yawDeg,
    leftArm: 'cross',
    rightArm: 'hold',
    leftHand: { dy: -26 },
    rightHand: CUP_CARRY_HAND_RIG,
    leftProp: 'none',
    rightProp: 'none',
    lean: walk.stance === 'walk' ? undefined : 0.8,
    headTilt: 0,
  };
  const rhW = actorHandWorldPos('bangUtoh', basePose, 1, pos, camPos, BANG_UTOH_H, {
    tiltComp: true,
    forwardOffset: 0.02,
  });
  const billboardYaw = Math.atan2(camPos[0] - pos[0], camPos[2] - pos[2]);
  const toCamX = Math.sin(billboardYaw);
  const toCamZ = Math.cos(billboardYaw);
  const rightCamX = Math.cos(billboardYaw);
  const rightCamZ = -Math.sin(billboardYaw);

  // Geser gelas sedikit ke kiri tangan 2D agar lingkaran tangan menggenggam dinding luar kanan gelas (bukan di dalam kopi)
  let cupX = rhW[0] - rightCamX * 0.032;
  const cupY = Math.max(0.97, rhW[1] + 0.015);
  let cupZ = rhW[2] - rightCamZ * 0.032;

  let sDepth = (cupX - pos[0]) * toCamX + (cupZ - pos[2]) * toCamZ;
  if (sDepth < 0.065) {
    const push = 0.065 - sDepth;
    cupX += toCamX * push;
    cupZ += toCamZ * push;
    sDepth = 0.065;
  }

  return {
    cupPos: [cupX, cupY, cupZ],
    cupRot: [0, billboardYaw, 0],
    rightHand: CUP_CARRY_HAND_RIG,
    pos,
    basePose,
  };
}

export type HeldDrinkCupState = {
  position: Vec3;
  rotation: Vec3;
  signedDepth: number;
  rightHand: HandRig;
  yawDeg: number;
};

/**
 * Menghitung posisi/rotasi `DrinkCup3D` dan `rightHand` Bang Utoh sepanjang `SH006` (`f826..1011`):
 * - `f826..850`: angkat vertikal keluar dari `OpenKardusMie3D` (`0.86 -> 1.16 m > 1.105 m`) sebelum bergerak mendatar.
 * - `f850..957` & `f996..1002`: pegang samping kanan (`signedDepth >= +0.065 m`, `handY >= 0.96 m`).
 * - `f958..996`: seruput rahasia (`mouthY = 380 px / 1.176 m`, pusat gelas `~1.065 m`, `signedDepth >= +0.10 m`).
 * - `f1002..1011`: ayun bersih ke meja & letakkan mulus di `[2.80, 0.809, -2.32]` (`cupBottom >= 0.760 m`).
 */
export function computeHeldDrinkCupState(frame: number, camPos?: Vec3): HeldDrinkCupState {
  const f = Math.max(SHOT_FRAMES.SH006.from, Math.min(SHOT_FRAMES.SH006.to - 1, Math.floor(frame)));
  const cam = camPos ?? sampleCamera(CAMS, f).pos;
  const carry = computeCupCarryPoseAt(f, cam);
  const { pos, basePose } = carry;
  const billboardYaw = Math.atan2(cam[0] - pos[0], cam[2] - pos[2]);
  const toCamX = Math.sin(billboardYaw);
  const toCamZ = Math.cos(billboardYaw);
  const rightCamX = Math.cos(billboardYaw);
  const rightCamZ = -Math.sin(billboardYaw);
  const { hipY, leanDeg } = bangUtohHipAndLean(basePose);

  const clampForwardDepth = (pt: Vec3, minD: number): Vec3 => {
    const d = (pt[0] - pos[0]) * toCamX + (pt[2] - pos[2]) * toCamZ;
    if (d >= minD) return pt;
    const push = minD - d;
    return [pt[0] + toCamX * push, pt[1], pt[2] + toCamZ * push];
  };

  let cupPos: Vec3 = carry.cupPos;
  let cupRot: Vec3 = carry.cupRot;
  let rightHand: HandRig = carry.rightHand;

  if (f <= 850) {
    // Pickup dari dalam OpenKardusMie3D: angkat vertikal f826..836 lalu bawa keluar f836..850
    const carry850 = computeCupCarryPoseAt(850, camPos ?? sampleCamera(CAMS, 850).pos);
    if (f <= 836) {
      const tUp = smooth01((f - 826) / 10);
      cupPos = [3.22, 0.86 + (1.16 - 0.86) * tUp, -2.35];
    } else {
      const tHoriz = smooth01((f - 836) / 14);
      const tDown = smooth01((tHoriz - 0.35) / 0.65);
      cupPos = [
        3.22 + (carry850.cupPos[0] - 3.22) * tHoriz,
        1.16 + (carry850.cupPos[1] - 1.16) * tDown,
        -2.35 + (carry850.cupPos[2] - -2.35) * tHoriz,
      ];
    }
    const gripWorld: Vec3 = [
      cupPos[0] + rightCamX * 0.028,
      Math.max(0.92, cupPos[1] - 0.015),
      cupPos[2] + rightCamZ * 0.028,
    ];
    const pickupReach = projectWorldToPreLeanCanvas(gripWorld, pos, cam, BANG_UTOH_H, hipY, leanDeg);
    const carryHandPt = actorHandPoint('bangUtoh', carry.basePose, 1);
    const tBlend = f <= 836 ? 0 : smooth01((f - 836) / 14);
    const rx = pickupReach.x + (carryHandPt.rawX - pickupReach.x) * tBlend;
    const ry = pickupReach.y + (carryHandPt.rawY - pickupReach.y) * tBlend;
    rightHand = { reach: { x: rx, y: ry, t: 1 } };
  } else if (f >= 958 && f <= 996) {
    // Covert Sip: ujung sedotan (+0.115 m) ke mulut (mouthY = 380 px / 1.176 m), gelas di bawah/samping dagu (~1.065 m)
    const sipT = bangUtohSipT(f);
    const yawRad = ((basePose.yawDeg ?? 0) * Math.PI) / 180;
    const mouthLocalX = 250 * (1 - 0.1 * Math.sin(yawRad) * Math.sin(yawRad)) * 0.43 * Math.sin(yawRad); // ~ -50.9 px
    const mouthWorldOffset = (mouthLocalX / ACTOR_H) * BANG_UTOH_H; // ~ -0.091 m sepanjang rightCam
    const cupTargetRaw: Vec3 = [
      pos[0] + rightCamX * (mouthWorldOffset + 0.044) + toCamX * 0.125,
      1.065,
      pos[2] + rightCamZ * (mouthWorldOffset + 0.044) + toCamZ * 0.125,
    ];
    const sipCupPos = clampForwardDepth(cupTargetRaw, 0.105);
    cupPos = lerpVec3(carry.cupPos, sipCupPos, sipT);
    cupPos = clampForwardDepth(cupPos, 0.065 + 0.04 * sipT);
    cupRot = [0, billboardYaw, 0.12 * sipT];

    const sipGripWorld: Vec3 = [
      sipCupPos[0] + rightCamX * 0.036,
      sipCupPos[1] + 0.008,
      sipCupPos[2] + rightCamZ * 0.036,
    ];
    const sipReach = projectWorldToPreLeanCanvas(sipGripWorld, pos, cam, BANG_UTOH_H, hipY, leanDeg);
    rightHand = {
      reach: { x: sipReach.x, y: sipReach.y, t: sipT },
      dx: CUP_CARRY_HAND_RIG.dx! * (1 - sipT),
      dy: CUP_CARRY_HAND_RIG.dy! * (1 - sipT),
      front: sipT > 0.15,
    };
  } else if (f >= 1002) {
    // Desk Placement f1002..1011: ayun keluar ke kiri torso sebelum masuk -Z menuju [2.80, 0.809, -2.32]
    const carry1002 = computeCupCarryPoseAt(1002, camPos ?? sampleCamera(CAMS, 1002).pos);
    const tPlace = smooth01((f - 1002) / 9);
    const ctrl: Vec3 = [
      Math.min(2.84, carry1002.cupPos[0] - rightCamX * 0.36 + toCamX * 0.04),
      0.96,
      carry1002.cupPos[2] - rightCamZ * 0.36 + toCamZ * 0.04,
    ];
    const om = 1 - tPlace;
    cupPos = [
      Math.min(2.85, om * om * carry1002.cupPos[0] + 2 * om * tPlace * ctrl[0] + tPlace * tPlace * CUP_DESK_TARGET[0]),
      Math.max(0.809, om * om * carry1002.cupPos[1] + 2 * om * tPlace * ctrl[1] + tPlace * tPlace * CUP_DESK_TARGET[1]),
      om * om * carry1002.cupPos[2] + 2 * om * tPlace * ctrl[2] + tPlace * tPlace * CUP_DESK_TARGET[2],
    ];
    cupRot = [0, billboardYaw * (1 - tPlace), 0];

    const handWorld: Vec3 = [
      cupPos[0] + rightCamX * 0.025,
      Math.max(0.90, cupPos[1] + 0.03),
      cupPos[2] + rightCamZ * 0.025,
    ];
    const placeReach = projectWorldToPreLeanCanvas(handWorld, pos, cam, BANG_UTOH_H, hipY, leanDeg);
    // Jaga rhW[1] >= 0.890 m (>= 0.885 m) selama penempatan
    const maxPy = ACTOR_SOLE_Y - (0.89 / BANG_UTOH_H) * ACTOR_H;
    const clampedY = Math.min(placeReach.y, maxPy);
    const reachT = smooth01((f - 1002) / 3);
    rightHand = {
      reach: { x: placeReach.x, y: clampedY, t: reachT },
      dx: CUP_CARRY_HAND_RIG.dx! * (1 - reachT),
      dy: CUP_CARRY_HAND_RIG.dy! * (1 - reachT),
    };
  }

  const signedDepth = (cupPos[0] - pos[0]) * toCamX + (cupPos[2] - pos[2]) * toCamZ;
  return {
    position: cupPos,
    rotation: cupRot,
    signedDepth,
    rightHand,
    yawDeg: basePose.yawDeg ?? 0,
  };
}

function bangUtohPoseFor(frame: number, camPos: Vec3): ActorPose {
  const f = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.floor(frame)));
  const shot = shotBoundsAt(f);
  const propState = resolveDeskPropState(f);
  const holdingKardus = propState.kardusMie === 'open-held' || propState.kardusMie === 'closed-held';
  const holdingCup = propState.drinkCup === 'held';
  const retractingCup = shot.id === 'SH007' && f >= 1012 && f <= 1024;

  // Ekspresi (2f lead sebelum kata pemicu & loop f2695..f2699 === f0)
  let face: ActorPose['face'] = 'neutral';
  let hatPop = 0;
  if (shot.id === 'SH001' || f >= 2695) {
    face = 'shock';
    hatPop = 1;
  } else if (shot.id === 'SH002') {
    face = 'smug';
  } else if (shot.id === 'SH003') {
    face = f >= 445 ? 'smug' : 'neutral';
  } else if (shot.id === 'SH004') {
    face = f >= 540 ? 'smug' : 'idea';
  } else if (shot.id === 'SH005') {
    face = f >= 760 ? 'smug' : 'nervous';
  } else if (shot.id === 'SH006') {
    face = f >= 996 ? 'nervous' : f >= 958 ? 'happy' : 'smug';
  } else if (shot.id === 'SH007') {
    face = f >= 1192 ? 'nervous' : 'focus';
  } else if (shot.id === 'SH008' || shot.id === 'SH009') {
    face = 'nervous';
  } else if (shot.id === 'SH010') {
    face = f >= 1765 ? 'nervous' : 'strain';
  } else if (shot.id === 'SH011') {
    if (f >= 1914) {
      face = 'shock';
      hatPop = springPop(f, 1914);
    } else {
      face = 'nervous';
    }
  } else if (shot.id === 'SH012') {
    face = f >= 2191 ? 'sad' : 'nervous';
  } else if (shot.id === 'SH013') {
    face = 'sad';
  } else if (shot.id === 'SH014') {
    face = f >= 2420 ? 'sad' : 'strain';
  } else if (shot.id === 'SH015') {
    face = 'sad';
  }

  // Pose lengan aktif di atas bibir meja (NOL 'rest' di sekitar KP2_LectDesk)
  let leftArm: ArmPose = 'cross';
  let rightArm: ArmPose = 'cross';
  let leftHand: HandRig | undefined;
  let rightHand: HandRig | undefined;

  if (holdingKardus) {
    leftArm = 'hold';
    rightArm = 'hold';
  } else if (holdingCup) {
    leftArm = 'cross';
    rightArm = 'hold';
    rightHand = computeHeldDrinkCupState(f, camPos).rightHand;
  } else if (retractingCup) {
    leftArm = 'cross';
    rightArm = 'cross';
    const cupEnd = computeHeldDrinkCupState(1011, camPos);
    const retractT = smooth01((f - 1012) / 12);
    const endReach = cupEnd.rightHand.reach!;
    rightHand = {
      from: 'hold',
      t: retractT,
      reach: { x: endReach.x, y: endReach.y, t: 1 - retractT },
      dy: -26 * retractT,
    };
  } else if (shot.id === 'SH005') {
    leftArm = 'cross';
    rightArm = f >= 740 ? 'point' : 'hold';
  } else if (shot.id === 'SH007') {
    leftArm = 'cross';
    rightArm = f >= 1192 ? 'raise' : 'cross';
  } else if (shot.id === 'SH009') {
    leftArm = f < 1584 ? 'wave' : 'cross';
    rightArm = 'raise';
  } else if (shot.id === 'SH010') {
    leftArm = 'cross';
    rightArm = 'raise';
  } else if (shot.id === 'SH011') {
    leftArm = 'raise';
    rightArm = 'raise';
  } else if (shot.id === 'SH012') {
    leftArm = f < 2191 ? 'point' : 'cross';
    rightArm = f < 2191 ? 'raise' : 'cross';
  } else if (shot.id === 'SH013') {
    leftArm = 'pray';
    rightArm = 'pray';
  }

  if (leftArm === 'cross') {
    leftHand = { dy: -26 };
  }
  if (rightArm === 'cross' && !rightHand) {
    rightHand = { dy: -26 };
  }

  const talk = talkGated(UTOH_WORDS, f, { fps: FPS, rms: (fr) => rmsAt('bangUtoh', fr, FPS) });
  const blink = safeBlinkAt(f, 1, UTOH_SWAP_FRAMES);

  // SH004 (f477..f600): Bang Utoh diam di [1.55, 0, -1.05] & berputar kontinu yawDeg ∈ [-45°, +55°],
  // lalu handoff mulus ke computeWalkState() pada f601..f702.
  if (shot.id === 'SH004' && f <= 600) {
    const tTurn = smooth01((f - 477) / (600 - 477));
    const yawDeg = -45 + 100 * tTurn;
    const vf = viewFromYawDeg(yawDeg);
    const pos = UTOH_WP.orbitAnchor;
    const basePose: ActorPose = {
      face,
      blink,
      talk,
      stance: 'stand',
      gait: 'planted',
      walkPhase: 0,
      strideBlend: 0,
      view: vf.view,
      facing: vf.facing,
      yawDeg,
      headYawDeg: yawDeg,
      leftArm,
      rightArm,
      leftProp: 'none',
      rightProp: 'none',
      hatPop,
      lean: 1.5,
      headTilt: 0,
    };
    const kState = computeHeldKardusState(pos, basePose, camPos, BANG_UTOH_H, { boxBottomY: 0.735 });
    leftHand = kState.leftHand;
    rightHand = kState.rightHand;
    if (f >= 515 && f <= 565) {
      // Tepuk ringan lembut sepanjang sisi luar kanan tutup kardus tanpa menembus bidang kardus
      const pat = Math.sin(((f - 515) / 50) * Math.PI * 4);
      rightHand = { ...kState.rightHand, dx: 6 * Math.abs(pat), dy: -10 * Math.abs(pat) };
    }
    return {
      ...basePose,
      leftHand,
      rightHand,
    };
  }

  const idleYawDeg = shot.id === 'SH002' ? 118 : shot.id === 'SH003' ? -45 : -65;
  const walk = computeWalkState(
    (fr) => bangUtohShotPos(shot.from, fr),
    f,
    BANG_UTOH_H,
    camPos,
    {
      fps: FPS,
      startFrame: shot.id === 'SH004' ? 601 : shot.from,
      idleYawDeg,
      leftArmOverride: leftArm,
      rightArmOverride: rightArm,
    },
  );

  let yawDeg = walk.yawDeg;
  if (shot.id === 'SH004' && f > 600 && f <= 612) {
    yawDeg = lerpDeg(55, walk.yawDeg, smooth01((f - 600) / 12));
  } else if (holdingCup) {
    yawDeg = bangUtohSh006WalkAndYaw(f, camPos).yawDeg;
  } else if (retractingCup) {
    yawDeg = lerpDeg(-75, walk.yawDeg, smooth01((f - 1012) / 12));
  }
  const vf = viewFromYawDeg(yawDeg);

  const lean =
    walk.stance === 'walk'
      ? shot.id === 'SH002'
        ? 4.5
        : undefined
      : shot.id === 'SH001' || f >= 2695
        ? -4.5
        : f === 703 || f === 704 || f === 705
          ? 5
          : 0.8;

  const basePose: ActorPose = {
    face,
    blink,
    talk,
    stance: walk.stance,
    gait: walk.gait,
    walkPhase: walk.walkPhase,
    strideBlend: walk.strideBlend,
    view: vf.view,
    facing: vf.facing,
    yawDeg,
    headYawDeg: yawDeg,
    leftArm: walk.leftArm,
    rightArm: walk.rightArm,
    leftHand,
    rightHand,
    leftProp: 'none',
    rightProp: 'none',
    hatPop,
    lean,
    headTilt: shot.id === 'SH001' || f >= 2695 ? -3 : 0,
  };

  if (holdingKardus) {
    const pos = bangUtohShotPos(shot.from, f);
    const boxBottomY = kardusBoxBottomForFrame(f, pos, (yawDeg * Math.PI) / 180);
    const kState = computeHeldKardusState(pos, basePose, camPos, BANG_UTOH_H, { boxBottomY });
    return {
      ...basePose,
      leftHand: kState.leftHand,
      rightHand: kState.rightHand,
    };
  }

  return basePose;
}

function aryaPoseFor(frame: number, camPos: Vec3): ActorPose {
  const f = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.floor(frame)));
  const shot = shotBoundsAt(f);
  const propState = resolveDeskPropState(f);
  const holdingNote = propState.diegeticNote === 'held';
  const aryaStrike = strikeEnvelope(f, NOTE_SLAP_FRAME);

  // Ekspresi (2f lead sebelum kata pemicu)
  let face: ActorPose['face'] = 'neutral';
  if (shot.id === 'SH001' || f >= 2509) {
    face = 'smug';
  } else if (shot.id === 'SH002' || shot.id === 'SH003' || shot.id === 'SH004') {
    face = 'neutral';
  } else if (shot.id === 'SH005') {
    face = f >= 705 ? 'skeptical' : 'neutral';
  } else if (shot.id === 'SH006') {
    face = f >= 979 ? 'focus' : 'neutral';
  } else if (shot.id === 'SH007') {
    face = f >= 1013 ? 'focus' : 'neutral';
  } else if (shot.id === 'SH008') {
    face = 'focus';
  } else if (shot.id === 'SH009') {
    face = f >= 1584 ? 'skeptical' : 'focus';
  } else if (shot.id === 'SH010') {
    face = 'skeptical';
  } else if (shot.id === 'SH011') {
    face = f >= 1918 ? 'smug' : 'skeptical';
  } else if (shot.id === 'SH012') {
    face = f >= 2191 ? 'angry' : 'smug';
  } else if (shot.id === 'SH013' || shot.id === 'SH014') {
    face = 'angry';
  }

  // Lengan: selalu >= 0.88 m di sekitar KP2_LectDesk (nol 'rest' saat di sebelah meja)
  const pos = aryaShotPos(shot.from, f);
  const nearDesk = pos[0] >= 0.8;
  let leftArm: ArmPose | undefined = nearDesk ? 'cross' : undefined;
  let rightArm: ArmPose | undefined = nearDesk ? 'cross' : undefined;
  let leftHand: HandRig | undefined;
  let rightHand: HandRig | undefined;

  if (holdingNote) {
    leftArm = 'cross';
    rightArm = 'hold';
    if (aryaStrike.phase === 'windup' || aryaStrike.phase === 'hold') {
      rightHand = { dy: -42 * Math.abs(aryaStrike.value) };
    }
  } else if (shot.id === 'SH005' && f >= 765) {
    leftArm = 'cross';
    rightArm = 'point';
  } else if (shot.id === 'SH007' && f >= 1090 && f <= 1185) {
    leftArm = 'cross';
    rightArm = 'point';
  } else if (shot.id === 'SH013' && aryaStrike.phase !== 'idle') {
    leftArm = 'pray';
    rightArm = aryaStrike.phase === 'strike' ? 'point' : 'hold';
    if (aryaStrike.phase === 'follow') {
      rightHand = { from: 'point', t: aryaStrike.progress };
    }
  } else if (shot.id === 'SH013') {
    leftArm = 'pray';
    rightArm = 'pray';
  }

  if (leftArm === 'cross') {
    leftHand = { dy: -26 };
  }
  if (rightArm === 'cross' && !rightHand) {
    rightHand = { dy: -26 };
  }

  const idleYawDeg = shot.id === 'SH002' ? 150 : shot.id === 'SH006' && f <= 978 ? -115 : 47;
  const walk = computeWalkState(
    (fr) => aryaShotPos(shot.from, fr),
    f,
    1.96,
    camPos,
    {
      fps: FPS,
      startFrame: shot.from,
      idleYawDeg,
      leftArmOverride: leftArm,
      rightArmOverride: rightArm,
    },
  );
  const vf = viewFromYawDeg(walk.yawDeg);

  return {
    face,
    blink: safeBlinkAt(f, 2, ARYA_SWAP_FRAMES),
    talk: talkGated(ARYA_WORDS, f, { fps: FPS, rms: (fr) => rmsAt('arya', fr, FPS) }),
    stance: walk.stance,
    gait: walk.gait,
    walkPhase: walk.walkPhase,
    strideBlend: walk.strideBlend,
    view: vf.view,
    facing: vf.facing,
    yawDeg: walk.yawDeg,
    headYawDeg: walk.yawDeg,
    leftArm: walk.leftArm,
    rightArm: walk.rightArm,
    leftHand,
    rightHand,
    leftProp: 'none',
    rightProp: 'none',
    lean: walk.stance === 'walk' ? undefined : 0,
    headTilt: 0,
  };
}

function raraPoseFor(frame: number, camPos: Vec3): ActorPose {
  const f = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.floor(frame)));
  const shot = shotBoundsAt(f);
  const propState = resolveDeskPropState(f);
  const holdingPhone = propState.calculatorPhone === 'held';

  let face: ActorPose['face'] = 'smug';
  if (shot.id === 'SH002' || shot.id === 'SH003') {
    face = 'skeptical';
  } else if (shot.id === 'SH008' || shot.id === 'SH010') {
    face = 'smug';
  } else if (shot.id === 'SH014') {
    face = 'smug';
  } else if (shot.id === 'SH001' || shot.id === 'SH015') {
    face = 'smug';
  }

  let leftArm: ArmPose = 'hip';
  let rightArm: ArmPose = 'hip';
  if (holdingPhone) {
    leftArm = 'hip';
    rightArm = 'hold';
  } else if (shot.id === 'SH003' && f >= 316 && f <= 450) {
    leftArm = 'hip';
    rightArm = 'point';
  }

  const idleYawDeg = shot.id === 'SH003' ? 75 : shot.id === 'SH014' ? 55 : 70;
  const walk = computeWalkState(
    () => KAMPUS_SET_SPOTS.rara,
    f,
    1.9,
    camPos,
    {
      fps: FPS,
      startFrame: shot.from,
      idleYawDeg,
      leftArmOverride: leftArm,
      rightArmOverride: rightArm,
    },
  );
  const vf = viewFromYawDeg(walk.yawDeg);

  return {
    face,
    blink: safeBlinkAt(f, 3, RARA_SWAP_FRAMES),
    talk: talkGated(RARA_WORDS, f, { fps: FPS, rms: (fr) => rmsAt('rara', fr, FPS) }),
    stance: 'stand',
    gait: 'planted',
    walkPhase: 0,
    strideBlend: 0,
    view: vf.view,
    facing: vf.facing,
    yawDeg: walk.yawDeg,
    headYawDeg: walk.yawDeg,
    leftArm,
    rightArm,
    leftProp: 'none',
    rightProp: 'none',
    lean: shot.id === 'SH003' ? 2 : 0,
    headTilt: 0,
  };
}

/** Mulut `abu` hanya terbuka selama 4 jendela `SFX-ABU-1..4` (`NONVERBAL`). */
export function catTalkAt(frame: number): TalkSample {
  const f = Math.round(frame);
  const ev = ABU_EVENTS.find((e) => f >= e.startFrame && f < e.endFrame);
  if (!ev) return { open: 0, shape: 'closed' };
  const span = Math.max(1, ev.endFrame - ev.startFrame);
  const p = (f - ev.startFrame) / span;
  const env = Math.sin(Math.PI * p);
  const pulse = 0.55 + 0.45 * Math.sin(p * Math.PI * 3);
  const open = Number((env * pulse * 0.85).toFixed(3));
  if (open < 0.16) return { open: 0, shape: 'closed' };
  return { open, shape: open > 0.5 ? 'mid' : 'small' };
}

/** Pose lengkap `abu` (2D `<CatBillboard />` 360° + `uReliefMap`) pada `frame` (`0..2699`). */
export function catPoseFor(frame: number, _camPos?: Vec3): CatPose {
  const f = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.floor(frame)));
  const shot = shotBoundsAt(f);
  const abuStrike = strikeEnvelope(f, CUP_TIP_FRAME);

  // Fase periodik penuh terhadap 2700f agar f2699 -> f0 loop mulus
  const tailPhase = (f / TOTAL_FRAMES) * Math.PI * 2 * 15;
  const breathPhase = (f / TOTAL_FRAMES) * Math.PI * 2 * 30;

  // Tidur selama kilas balik awal hingga kardus mendarat (f102..f704)
  if (f >= SHOT_FRAMES.SH002.from && f < 705) {
    return {
      face: 'tired',
      blink: 1,
      talk: { open: 0, shape: 'closed' },
      stance: 'sleep',
      gait: 'planted',
      tailPhase,
      breathPhase,
      earTwitch: 0,
      pawRaise: 'none',
      yawDeg: 22,
      headYawDeg: 22,
      lean: 0,
    };
  }

  let face: CatPose['face'] = 'smug';
  let yawDeg = 22;
  let headYawDeg = 22;
  let lean = 0;
  let earTwitch = 0;
  let pawRaise: CatPose['pawRaise'] = 'none';
  let pawAngle: number | undefined;
  let pawReach: number | undefined;

  if (shot.id === 'SH001' || f >= 2680) {
    face = 'smug';
    yawDeg = 22;
    headYawDeg = 22;
  } else if (shot.id === 'SH005') {
    face = 'tired';
    earTwitch = f <= 725 ? Math.sin(f * 0.45) * 0.65 : 0;
  } else if (shot.id === 'SH006') {
    face = f >= 940 ? 'neutral' : 'tired';
  } else if (shot.id === 'SH007') {
    if (f >= 1220) {
      face = 'focus';
      headYawDeg = 22 + 46 * smooth01((f - 1220) / (1266 - 1220));
    } else {
      face = 'neutral';
    }
  } else if (shot.id === 'SH008') {
    face = 'focus';
    yawDeg = 38;
    headYawDeg = 62;
    lean = 7;
    earTwitch = Math.sin(f * 0.3) * 0.45;
  } else if (shot.id === 'SH009' || shot.id === 'SH010') {
    face = 'focus';
    yawDeg = 42;
    headYawDeg = 65;
    lean = 9;
  } else if (shot.id === 'SH011') {
    face = f >= 1915 ? 'smug' : 'focus';
    const settleT = f >= 1923 ? smooth01((f - 1923) / 14) : 0;
    yawDeg = 42 - 20 * settleT;
    headYawDeg = 65 - 43 * settleT;
    lean = 9 * (1 - settleT);
  } else if (shot.id === 'SH012') {
    face = 'happy';
  } else if (shot.id === 'SH013' || shot.id === 'SH014') {
    face = 'smug';
  } else if (shot.id === 'SH015') {
    if (f >= 2585 && f <= 2620) {
      face = f <= 2607 ? 'happy' : 'smug';
      pawRaise = 'right';
      pawAngle = -25;
      pawReach = f <= 2607 ? 0.7 : 0.7 * (1 - smooth01((f - 2607) / 13));
    } else {
      face = 'smug';
    }
  }

  // `strikeEnvelope(frame, 1914)` — 4f windup (f1904–1907) -> 6f hold (f1908–1913) -> 1f strike (f1914) -> 8f follow (f1915–1922)
  if (abuStrike.phase !== 'idle') {
    pawRaise = 'right';
    if (abuStrike.phase === 'windup') {
      pawReach = 0.25 + 0.95 * abuStrike.progress;
      pawAngle = -45 - 20 * abuStrike.progress;
    } else if (abuStrike.phase === 'hold') {
      pawReach = 1.2;
      pawAngle = -65;
    } else if (abuStrike.phase === 'strike') {
      pawReach = 1.55;
      pawAngle = 18;
    } else {
      pawReach = Math.max(0, 1.55 * (1 - abuStrike.progress));
      pawAngle = 18 - 40 * abuStrike.progress;
    }
  }

  return {
    face,
    blink: safeBlinkAt(f, 4, ABU_SWAP_FRAMES),
    talk: catTalkAt(f),
    stance: 'sit',
    gait: 'planted',
    tailPhase,
    breathPhase,
    earTwitch,
    pawRaise,
    pawAngle,
    pawReach,
    yawDeg,
    headYawDeg,
    lean,
  };
}

/** Pose resmi seluruh karakter manusia (`bangUtoh`, `arya`, `rara`) pada `frame`. */
export function poseFor(actorId: HumanActorId, frame: number, camPos?: Vec3): ActorPose {
  const cam = camPos ?? sampleCamera(CAMS, Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.floor(frame)))).pos;
  if (actorId === 'bangUtoh') return bangUtohPoseFor(frame, cam);
  if (actorId === 'arya') return aryaPoseFor(frame, cam);
  return raraPoseFor(frame, cam);
}

// =============================================================================
// Jembatan 2D-Hand -> 3D-Prop (`actorHandWorldPos` `rawZ` + `tiltComp: true`)
// =============================================================================

/**
 * Menghitung `HandPropAnchors` dunia 3D bagi prop yang sedang digenggam tangan 2D
 * (`KardusMie3D`, `DrinkCup3D`, `DiegeticNote3D`, `CalculatorPhone3D`) via `actorHandWorldPos(..., { tiltComp: true, forwardOffset: 0.02 })`.
 */
export function heldPropAnchorsFor(frame: number, camPos?: Vec3): HandPropAnchors {
  const f = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.floor(frame)));
  const cam = camPos ?? sampleCamera(CAMS, f).pos;
  const state = resolveDeskPropState(f);
  const anchors: HandPropAnchors = {};

  if (state.kardusMie === 'open-held' || state.kardusMie === 'closed-held') {
    const pos = bangUtohPosAt(f);
    const pose = bangUtohPoseFor(f, cam);
    const boxBottomY = kardusBoxBottomForFrame(f, pos, ((pose.yawDeg ?? 0) * Math.PI) / 180);
    const kState = computeHeldKardusState(pos, pose, cam, BANG_UTOH_H, { boxBottomY });
    anchors.kardusMie = {
      position: kState.position,
      rotation: kState.rotation,
    };
  }

  if (state.drinkCup === 'held') {
    const cup = computeHeldDrinkCupState(f, cam);
    anchors.drinkCup = {
      position: cup.position,
      rotation: cup.rotation,
    };
  }

  if (state.diegeticNote === 'held') {
    const pos = aryaPosAt(f);
    const pose = aryaPoseFor(f, cam);
    const rh = actorHandWorldPos('arya', pose, 1, pos, cam, 1.96, { tiltComp: true, forwardOffset: 0.035 });
    const camYaw = Math.atan2(cam[0] - pos[0], cam[2] - pos[2]);
    const camRightX = Math.cos(camYaw);
    const camRightZ = -Math.sin(camYaw);
    anchors.diegeticNote = {
      position: [rh[0] + camRightX * 0.075, rh[1] + 0.015, rh[2] + camRightZ * 0.075],
      rotation: [0, camYaw, 0],
    };
  }

  if (state.calculatorPhone === 'held') {
    const pos = raraPosAt(f);
    const pose = raraPoseFor(f, cam);
    const rh = actorHandWorldPos('rara', pose, 1, pos, cam, 1.9, { tiltComp: true, forwardOffset: 0.02 });
    const camYaw = Math.atan2(cam[0] - pos[0], cam[2] - pos[2]);
    anchors.calculatorPhone = {
      position: rh,
      rotation: [0.16, camYaw, 0],
    };
  }

  return anchors;
}

// =============================================================================
// Daftar Frame Langkah Kaki Deterministik (`FOOTSTEP_FRAMES`)
// =============================================================================

function computeFootstepsFor(actorId: 'bangUtoh' | 'arya'): number[] {
  const frames: number[] = [];
  let prevHalfCycle = -1;
  let prevShotFrom = -1;
  let lastStep = -100;

  for (let f = 0; f < TOTAL_FRAMES; f++) {
    const shot = shotBoundsAt(f);
    const cam = sampleCamera(CAMS, f).pos;
    const pose = actorId === 'bangUtoh' ? bangUtohPoseFor(f, cam) : aryaPoseFor(f, cam);
    if (shot.from !== prevShotFrom) {
      prevHalfCycle = -1;
      prevShotFrom = shot.from;
    }
    if (pose.stance === 'walk') {
      const halfCycle = Math.floor((pose.walkPhase ?? 0) * 2);
      if (prevHalfCycle !== -1 && halfCycle !== prevHalfCycle && f - lastStep >= 8) {
        frames.push(f);
        lastStep = f;
      }
      prevHalfCycle = halfCycle;
    } else {
      prevHalfCycle = -1;
    }
  }
  return frames;
}

export const FOOTSTEP_FRAMES = {
  bangUtoh: computeFootstepsFor('bangUtoh'),
  arya: computeFootstepsFor('arya'),
} as const;

export const ALL_FOOTSTEP_FRAMES: number[] = [...FOOTSTEP_FRAMES.bangUtoh, ...FOOTSTEP_FRAMES.arya].sort((a, b) => a - b);

// =============================================================================
// Pose Thumbnail (`Thumbnail.tsx`, `THUMB_CAM`, `THUMBNAIL-DIRECTION.md`)
// =============================================================================

export const THUMB_CAST = {
  bangUtoh: {
    id: 'bangUtoh' as const,
    preset: 'bangUtoh' as const,
    position: KAMPUS_SET_SPOTS.bangUtohThumb,
    height: 1.96,
    pose: (() => {
      const r = resolve25DView(KAMPUS_SET_SPOTS.bangUtohThumb, -45, THUMB_CAM.pos);
      const basePose: ActorPose = {
        face: 'shock',
        blink: 0,
        talk: 0,
        stance: 'stand',
        gait: 'planted',
        view: r.view,
        facing: r.facing,
        yawDeg: r.yawDeg,
        headYawDeg: r.yawDeg,
        leftArm: 'hold',
        rightArm: 'hold',
        leftProp: 'none',
        rightProp: 'none',
        hatPop: 1,
        lean: -4.5,
      };
      const kState = computeHeldKardusState(KAMPUS_SET_SPOTS.bangUtohThumb, basePose, THUMB_CAM.pos, BANG_UTOH_H);
      return {
        ...basePose,
        leftHand: kState.leftHand,
        rightHand: kState.rightHand,
      } satisfies ActorPose;
    })(),
  },
  arya: {
    id: 'arya' as const,
    preset: 'arya' as const,
    position: KAMPUS_SET_SPOTS.aryaHold,
    height: 1.96,
    pose: (() => {
      const r = resolve25DView(KAMPUS_SET_SPOTS.aryaHold, 47, THUMB_CAM.pos);
      return {
        face: 'smug',
        blink: 0,
        talk: 0,
        stance: 'stand',
        gait: 'planted',
        view: r.view,
        facing: r.facing,
        yawDeg: r.yawDeg,
        headYawDeg: r.yawDeg,
        leftArm: 'cross',
        rightArm: 'hold',
        leftProp: 'none',
        rightProp: 'none',
        lean: 0,
      } satisfies ActorPose;
    })(),
  },
  abu: {
    id: 'abu' as const,
    preset: 'abu' as const,
    position: KAMPUS_SET_SPOTS.catDesk,
    height: 0.56,
    groundY: 0.76,
    pose: {
      face: 'smug',
      blink: 0,
      talk: 0,
      stance: 'sit',
      gait: 'planted',
      pawRaise: 'right',
      pawAngle: 20,
      pawReach: 0.85,
      tailPhase: 0.7,
      yawDeg: 28,
      headYawDeg: 28,
    } satisfies CatPose,
  },
} as const;
