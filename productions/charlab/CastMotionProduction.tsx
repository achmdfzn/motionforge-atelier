import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import {
  ActorBillboard,
  CameraRig,
  CatBillboard,
  GRADE_PRESETS,
  LIGHTS,
  POST_HYBRID_25D,
  PostStack,
  Stage,
  armTrackAt,
  beatPulse,
  blinkLidAt,
  catWalkCycleMeters,
  cobbleTexture,
  computeWalkState,
  mergeHand,
  talkWave,
  viewAxisFocus,
  waveHand,
  yawTrackAt,
  type ActorPose,
  type ArmPose,
  type CamPose,
  type CastPresetId,
  type CatPose,
  type CatPresetId,
  type Expression,
  type PostParams,
  type Vec3,
} from '../../engine';
import { SetPieces } from './LabStageSet';

/** QC gerak seluruh pemeran (9 dtk): jalan masuk -> gestur khas masing-masing -> lambaian -> putar 360° -> diam. */
export const CASTMOTION_FRAMES = 270;
const FPS = 30;
const STOP = 58;

type Member = { id: CastPresetId; h: number; left: ArmPose; right: ArmPose; face: Expression; talk?: boolean };
const BACK: Member[] = [
  { id: 'arya', h: 1.93, left: 'rest', right: 'present', face: 'happy', talk: true },
  { id: 'dimas', h: 1.92, left: 'hip', right: 'point', face: 'smug' },
  { id: 'tio', h: 1.93, left: 'present', right: 'present', face: 'happy', talk: true },
  { id: 'buSiti', h: 1.87, left: 'hip', right: 'point', face: 'angry', talk: true },
  { id: 'pakBudi', h: 1.95, left: 'hip', right: 'present', face: 'neutral', talk: true },
  { id: 'bangUdin', h: 1.96, left: 'rest', right: 'raise', face: 'happy' },
  { id: 'mbakYuni', h: 1.87, left: 'present', right: 'present', face: 'happy', talk: true },
];
const FRONT: Member[] = [
  { id: 'raka', h: 1.86, left: 'raise', right: 'raise', face: 'laugh' },
  { id: 'rara', h: 1.88, left: 'hip', right: 'present', face: 'happy', talk: true },
  { id: 'bangUtoh', h: 1.96, left: 'rest', right: 'point', face: 'idea', talk: true },
  { id: 'nay', h: 1.86, left: 'present', right: 'present', face: 'happy' },
  { id: 'ebot', h: 1.95, left: 'hip', right: 'present', face: 'smug', talk: true },
  { id: 'pakUjang', h: 1.98, left: 'hip', right: 'point', face: 'neutral', talk: true },
  { id: 'saka', h: 1.92, left: 'present', right: 'point', face: 'happy', talk: true },
];
const CATS: { id: CatPresetId; x: number }[] = [
  { id: 'oyen', x: -1.89 },
  { id: 'belang', x: 0.27 },
  { id: 'abu', x: 2.43 },
];
const CAM: CamPose = { pos: [0, 3.5, 9.6], look: [0, 0.96, -0.3], fov: 27, roll: 0 };

/** Jarak tersisa (m) menuju tanda berhenti: laju tetap lalu mengerem 14 frame. */
const remain = (f: number, stop: number, dist: number) => {
  const v = dist / (stop - 7);
  const left = stop - f;
  return left <= 0 ? 0 : left < 14 ? (v * left * left) / 28 : v * (left - 7);
};

export function castMotionActor(m: Member, i: number, row: 'front' | 'back', frame: number): { pos: Vec3; pose: ActorPose } {
  // Barisan belakang tepat di sela barisan depan setelah perspektif kamera (jaraknya ~1,24x lebih jauh).
  const x = row === 'back' ? ((i - 3) * 1.08 + 0.27) * 1.24 : (i - 3) * 1.08 - 0.27;
  const z = row === 'back' ? -1.7 : 0.55;
  const dir = row === 'back' ? -1 : 1;
  const stop = STOP + ((i * 5) % 7);
  const posAt = (f: number): Vec3 => [x - dir * remain(f, stop, 1.7), 0, z];
  const walk = computeWalkState(posAt, frame, m.h, CAM.pos, { actor: m.id });
  const g = stop + 12 + ((i * 3) % 5);
  const spin = 184 + i * 2;
  const { yawDeg, headYawDeg } = yawTrackAt(
    [
      { frame: 0, yaw: dir * 90 },
      { frame: stop, yaw: 0, dur: 8 },
      { frame: spin, yaw: dir * 360, dur: 46 },
    ],
    frame,
  );
  const turning = frame > spin && frame < spin + 46;
  const l = armTrackAt([{ frame: 0, arm: 'rest' }, { frame: g + 1, arm: m.left }, { frame: 128, arm: 'rest' }], frame);
  const r = armTrackAt([{ frame: 0, arm: 'rest' }, { frame: g, arm: m.right }, { frame: 130, arm: 'wave' }, { frame: 174, arm: 'rest' }], frame);
  const acting = frame >= g && frame < 128;
  const beat = acting ? beatPulse(frame, [g + 16, g + 30, g + 44]) : 0;
  const moving = walk.moving || turning;
  return {
    pos: posAt(frame),
    pose: {
      face: acting ? m.face : 'happy',
      talk: acting && m.talk ? talkWave(frame + i * 5, true, i + 1) : m.id === 'nay' && !moving ? { open: 0.7, shape: 'smile' } : undefined,
      blink: blinkLidAt(frame, i + (row === 'back' ? 31 : 11), FPS, [stop + 2]),
      stance: moving ? 'walk' : 'stand',
      walkPhase: turning ? ((frame - spin) / 23) % 1 : walk.walkPhase,
      strideBlend: turning ? 0.3 * Math.sin(((frame - spin) / 46) * Math.PI) : walk.strideBlend,
      view: 'front',
      yawDeg,
      headYawDeg,
      leftArm: l.arm,
      rightArm: r.arm,
      leftHand: l.hand,
      rightHand: mergeHand(r.hand, beat > 0 ? { dy: -15 * beat } : undefined, waveHand(frame, 139 + (i % 3), 172)),
      headTilt: moving ? undefined : 4 * beat,
      fx: 'none',
    },
  };
}

function catAt(i: number, x: number, frame: number): { pos: Vec3; pose: CatPose } {
  const posAt = (f: number): Vec3 => [x - remain(f, STOP, 0.62), 0, 1.35];
  const walk = computeWalkState(posAt, frame, 0.66, CAM.pos, { cycleMeters: catWalkCycleMeters(0.66) });
  const { yawDeg, headYawDeg } = yawTrackAt([{ frame: 0, yaw: 82 }, { frame: STOP, yaw: 24, dur: 9 }], frame);
  const meow = frame >= 132 + i * 6 && frame < 160 + i * 6;
  return {
    pos: posAt(frame),
    pose: {
      face: meow ? 'happy' : 'neutral',
      talk: talkWave(frame, meow, i + 2),
      blink: blinkLidAt(frame, 51 + i, FPS),
      stance: walk.moving ? 'walk' : 'sit',
      walkPhase: walk.walkPhase,
      tailPhase: frame * 0.12 + i,
      yawDeg,
      headYawDeg,
      view: 'front',
      pawRaise: meow ? 'right' : 'none',
      pawReach: meow ? 1 + 0.2 * Math.sin(frame * 0.6) : undefined,
    },
  };
}

export const CastMotionProduction: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const light = LIGHTS.noon;
  const groundMap = useMemo(() => cobbleTexture({ repeat: [150, 150] }), []);
  const post: PostParams = {
    ...POST_HYBRID_25D,
    ink: { ...POST_HYBRID_25D.ink, fogColor: light.fog.color, fogNear: light.fog.near, fogFar: light.fog.far },
    blur: 0,
    focus: viewAxisFocus(CAM.pos, CAM.look, [0, 1, 0]),
    grade: GRADE_PRESETS.noon,
  };
  const people = [...BACK.map((m, i) => ({ m, ...castMotionActor(m, i, 'back', frame) })), ...FRONT.map((m, i) => ({ m, ...castMotionActor(m, i, 'front', frame) }))];
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <ThreeCanvas
        shadows={{ type: THREE.PCFShadowMap }}
        width={width}
        height={height}
        camera={{ fov: CAM.fov, position: CAM.pos, near: 0.1, far: 800 }}
      >
        <CameraRig pose={CAM} />
        <Stage light={light} ground="#d9c59b" groundMap={groundMap} camPos={CAM.pos} camLook={CAM.look}>
          <group position={[0, 0, -2.6]}>
            <SetPieces lightId="noon" />
          </group>
          {people.map(({ m, pos, pose }) => (
            <ActorBillboard key={m.id} actor={m.id} pose={pose} position={pos} faceTo={CAM.pos} height={m.h} castShadow={light.card.castShadow} blobColor={light.card.blob} />
          ))}
          {CATS.map((c, i) => {
            const { pos, pose } = catAt(i, c.x, frame);
            return <CatBillboard key={c.id} cat={c.id} pose={pose} position={pos} faceTo={CAM.pos} height={0.66} castShadow={light.card.castShadow} blobColor={light.card.blob} />;
          })}
        </Stage>
        <PostStack params={post} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
