import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import {
  ActorBillboard,
  CameraRig,
  PostStack,
  Stage,
  ToplesKerupuk3D,
  actorHandWorldPos,
  kickOffset,
  sampleCamera,
  shotAt,
  viewAxisFocus,
  type Vec3,
} from '../../engine';
import { ACTORS, poseFor } from './cast';
import { LOOK, lightFor, postFor } from './look';
import { DEMO_TOPLES_KOSONG_SPOTS as SPOTS, JAR_LID_Y, SetPieces } from './set';
import { CAMS, DOF, DOF_TARGET, KICKS, LID_GRAB, LID_LIFTED, SHOTS } from './shots';

/** Demo tanpa VO → tanpa subtitle (ZERO 2D HUD). */
export const SUB_STACK = 'label-above' as const;

const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
};

export const DemoToplesKosongProduction: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const pose = sampleCamera(CAMS, frame);
  const shake = kickOffset(KICKS, frame, pose);
  const shot = shotAt(SHOTS, frame);
  const light = lightFor(shot.light);
  const focus = viewAxisFocus(pose.pos, pose.look, DOF_TARGET[shot.id] ?? pose.look);
  const post = postFor(shot.light, DOF[shot.id] ?? 0, focus);

  const utoh = ACTORS[0];
  const utohPose = poseFor(frame, pose.pos);

  // Tutup toples: diam di mulut toples → diangkat (f LID_GRAB..LID_LIFTED) → ikut tangan kanan.
  const lidClosed: Vec3 = [SPOTS.jar[0], SPOTS.jar[1] + JAR_LID_Y, SPOTS.jar[2]];
  let lidWorld: Vec3 = lidClosed;
  let lidRot: [number, number, number] = [0, 0, 0];
  if (frame >= LID_GRAB) {
    const hand = actorHandWorldPos('bangUtoh', utohPose, 1, utoh.base, pose.pos, utoh.height, { forwardOffset: 0.05 });
    const t = smooth((frame - LID_GRAB) / (LID_LIFTED - LID_GRAB));
    lidWorld = [
      lidClosed[0] + (hand[0] - lidClosed[0]) * t,
      lidClosed[1] + (hand[1] - lidClosed[1]) * t,
      lidClosed[2] + (hand[2] - lidClosed[2]) * t,
    ];
    lidRot = [0.45 * t, 0, -0.25 * t];
  }
  const lidOffset: [number, number, number] = [
    lidWorld[0] - lidClosed[0],
    lidWorld[1] - lidClosed[1],
    lidWorld[2] - lidClosed[2],
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <ThreeCanvas
        shadows={{ type: THREE.PCFShadowMap }}
        width={width}
        height={height}
        camera={{ fov: pose.fov, position: pose.pos, near: 0.05, far: 800 }}
      >
        <CameraRig pose={pose} shake={shake} />
        <Stage light={light} ground={LOOK.ground} showGround={false} camPos={pose.pos} camLook={pose.look} sunAnchor={sampleCamera(CAMS, shot.from)}>
          <SetPieces lightId={shot.light} />
          <ActorBillboard
            actor={utoh.preset}
            position={utoh.base}
            faceTo={pose.pos}
            pose={utohPose}
            height={utoh.height}
            castShadow={light.card.castShadow}
            blobColor={light.card.blob}
          />
          <ToplesKerupuk3D position={SPOTS.jar} kerupukCount={0} lidOffset={lidOffset} lidRotation={lidRot} />
        </Stage>
        <PostStack params={post} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
