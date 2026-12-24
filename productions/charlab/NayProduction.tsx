import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import {
  ActorBillboard,
  CameraRig,
  GRADE_PRESETS,
  LIGHTS,
  POST_HYBRID_25D,
  PostStack,
  REF_PUSH_CREEP,
  Stage,
  armTrackAt,
  beatPulse,
  blinkLidAt,
  cobbleTexture,
  computeWalkState,
  mergeHand,
  sampleCamera,
  talkWave,
  viewAxisFocus,
  waveHand,
  yawTrackAt,
  type ActorPose,
  type ArmKey,
  type CamKey,
  type PostParams,
  type TalkSample,
  type Vec3,
  type YawKey,
} from '../../engine';
import { SetPieces } from './LabStageSet';

/**
 * Perkenalan Nay (15 dtk, 450 frame, loop: panggung kosong di awal dan akhir):
 * masuk berjalan -> "ta-da" + senyum lebar -> melambai -> putar 360° -> bicara -> tertawa -> keluar berjalan.
 */
export const NAY_FRAMES = 450;
const FPS = 30;
const NAY_H = 1.86;
const Z = 0.4;
const WALK_IN = 54;
const WALK_OUT = 398;
const EXIT_X = 1.75;

/** Masuk dengan kecepatan tetap lalu mengerem 16 frame; keluar kebalikannya. */
export function nayPosAt(f: number): Vec3 {
  const cruise = EXIT_X / (WALK_IN - 8);
  const brake = (left: number) => (left <= 0 ? 0 : left < 16 ? (cruise * left * left) / 32 : cruise * (left - 8));
  if (f < WALK_IN) return [-brake(WALK_IN - f), 0, Z];
  return [brake(f - WALK_OUT), 0, Z];
}

const YAW: YawKey[] = [
  { frame: 0, yaw: 90 },
  { frame: WALK_IN, yaw: 0, dur: 8 },
  { frame: 204, yaw: 360, dur: 48 },
  { frame: 268, yaw: 382, dur: 7 },
  { frame: 334, yaw: 360, dur: 7 },
  { frame: WALK_OUT - 8, yaw: 450, dur: 8 },
];
const LEFT: ArmKey[] = [
  { frame: 0, arm: 'rest' },
  { frame: 66, arm: 'present' },
  { frame: 134, arm: 'hip', dur: 10 },
  { frame: 198, arm: 'rest' },
  { frame: 300, arm: 'present' },
  { frame: 336, arm: 'rest' },
];
const RIGHT: ArmKey[] = [
  { frame: 0, arm: 'rest' },
  { frame: 67, arm: 'present' },
  { frame: 134, arm: 'wave' },
  { frame: 192, arm: 'rest' },
  { frame: 270, arm: 'point' },
  { frame: 299, arm: 'present' },
  { frame: 337, arm: 'rest' },
  { frame: 366, arm: 'wave' },
  { frame: 388, arm: 'rest' },
];
const TALK_BEATS = [278, 290, 308, 320];
const LAUGH_BEATS = [340, 347, 354];
const GRIN: TalkSample = { open: 0.75, shape: 'smile' };

const CAMS: CamKey[] = [
  { frame: 0, cut: true, creepRate: 0, pose: { pos: [0, 1.32, 6.3], look: [0, 1.02, Z], fov: 31, roll: 0 } },
  { frame: 102, glide: 40, creepRate: REF_PUSH_CREEP, pose: { pos: [0, 1.42, 4.5], look: [0, 1.2, Z], fov: 31, roll: 0 } },
  { frame: 198, cut: true, creepRate: 0, pose: { pos: [0, 1.3, 6], look: [0, 1.0, Z], fov: 31, roll: 0 } },
  { frame: 264, cut: true, creepRate: REF_PUSH_CREEP, pose: { pos: [0.25, 1.44, 4.2], look: [0.02, 1.22, Z], fov: 31, roll: 0 } },
  { frame: 364, cut: true, creepRate: 0, pose: { pos: [0, 1.32, 6.3], look: [0, 1.02, Z], fov: 31, roll: 0 } },
];

export function nayPoseAt(frame: number): ActorPose {
  const walk = computeWalkState(nayPosAt, frame, NAY_H, (f) => sampleCamera(CAMS, f).pos, { actor: 'nay' });
  const turning = frame > 206 && frame < 252;
  const { yawDeg, headYawDeg } = yawTrackAt(YAW, frame);
  const l = armTrackAt(LEFT, frame);
  const r = armTrackAt(RIGHT, frame);
  const beat = beatPulse(frame, TALK_BEATS);
  const laugh = beatPulse(frame, LAUGH_BEATS);
  const grin = (frame >= 64 && frame < 200) || (frame >= 364 && frame < 390);
  const talking = frame >= 270 && frame < 330;
  const laughing = frame >= 334 && frame < 364;
  const tilt = Math.min(1, Math.max(0, (frame - 66) / 8)) - Math.min(1, Math.max(0, (frame - 130) / 8));

  return {
    face: laughing ? 'laugh' : 'happy',
    talk: grin ? GRIN : talking ? talkWave(frame, true, 4) : undefined,
    blink: blinkLidAt(frame, 23, FPS, [WALK_IN + 2, 206, 334]),
    // Putar di tempat memakai langkah kecil, bukan badan berputar di atas kaki diam.
    stance: walk.moving || turning ? 'walk' : 'stand',
    walkPhase: turning ? ((frame - 206) / 23) % 1 : walk.walkPhase,
    strideBlend: turning ? 0.3 * Math.sin(((frame - 206) / 46) * Math.PI) : walk.strideBlend,
    view: 'front',
    yawDeg,
    headYawDeg,
    leftArm: l.arm,
    rightArm: r.arm,
    leftHand: mergeHand(l.hand, beat > 0 && frame > 300 ? { dy: -16 * beat } : undefined),
    rightHand: mergeHand(
      l.arm === 'present' ? mergeHand(r.hand, { dy: -16 * beat }) : r.hand,
      waveHand(frame, 143, 190),
      waveHand(frame, 374, 388),
    ),
    headTilt: walk.moving || turning ? undefined : 6 * tilt + 3.5 * beat - 5 * laugh,
    lean: walk.moving || turning ? undefined : -2.5 * laugh,
    fx: 'none',
  };
}

export const NayProduction: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const light = LIGHTS.noon;
  const cam = sampleCamera(CAMS, frame);
  const groundMap = useMemo(() => cobbleTexture({ repeat: [150, 150] }), []);
  const post: PostParams = {
    ...POST_HYBRID_25D,
    ink: { ...POST_HYBRID_25D.ink, fogColor: light.fog.color, fogNear: light.fog.near, fogFar: light.fog.far },
    blur: 0.45,
    focus: viewAxisFocus(cam.pos, cam.look, [0, 1.2, Z]),
    grade: GRADE_PRESETS.noon,
  };
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <ThreeCanvas
        shadows={{ type: THREE.PCFShadowMap }}
        width={width}
        height={height}
        camera={{ fov: cam.fov, position: cam.pos, near: 0.1, far: 800 }}
      >
        <CameraRig pose={cam} />
        <Stage light={light} ground="#d9c59b" groundMap={groundMap} camPos={cam.pos} camLook={cam.look}>
          <SetPieces lightId="noon" />
          <ActorBillboard
            actor="nay"
            pose={nayPoseAt(frame)}
            position={nayPosAt(frame)}
            faceTo={cam.pos}
            height={NAY_H}
            castShadow={light.card.castShadow}
            blobColor={light.card.blob}
          />
        </Stage>
        <PostStack params={post} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
