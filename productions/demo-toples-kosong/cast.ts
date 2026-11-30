import type { ActorPose, CastPresetId, Vec3 } from '../../engine';
import { blinkLidAt, resolve25DView } from '../../engine';
import { DEMO_TOPLES_KOSONG_SPOTS as SPOTS } from './set';
import { FPS, LID_GRAB, REACTION, SKEPTICAL } from './shots';

export type Actor = {
  id: 'bangUtoh';
  preset: CastPresetId;
  base: Vec3;
  /** Arah hadap dunia (derajat, 0 = +Z, +90 = +X) untuk `resolve25DView`. */
  worldYaw: number;
  facing: number;
  height: number;
};

/** Karakter tunggal demo (`direction/DEMO-DIRECTION.md` §04). Kaki tertanam sepanjang shot (nol geser XZ). */
export const ACTORS: Actor[] = [
  { id: 'bangUtoh', preset: 'bangUtoh', base: SPOTS.utoh, worldYaw: 55, facing: 0.4, height: 1.96 },
];

export function poseFor(frame: number, camPos?: Vec3): ActorPose {
  const actor = ACTORS[0];
  const v25 = camPos ? resolve25DView(actor.base, actor.worldYaw, camPos) : null;
  const reacting = frame >= REACTION - 2; // reaksi mendarat 2 frame sebelum cut/SFX
  const reaching = frame >= 28 && frame < LID_GRAB;
  const holding = frame >= LID_GRAB;

  return {
    // Eskalasi wajah mengikuti langkah push-in: skeptis → gugup (f129) → kaget (f144).
    face: reacting ? 'shock' : frame >= 129 ? 'nervous' : frame >= SKEPTICAL ? 'skeptical' : frame >= LID_GRAB ? 'focus' : 'neutral',
    blink: blinkLidAt(frame, 3, FPS, [REACTION - 2]),
    talk: 0,
    stance: 'stand',
    view: v25?.view ?? 'threeQuarter',
    leftArm: reacting ? 'raise' : 'rest',
    rightArm: reacting ? 'raise' : holding ? 'hold' : reaching ? 'point' : 'rest',
    leftProp: 'none',
    rightProp: 'none',
    lean: reaching ? 3 : holding && !reacting ? 1.5 : 0,
    headTilt: reacting ? -5 : frame >= SKEPTICAL ? 4 : 0,
    facing: v25?.facing ?? actor.facing,
  };
}
