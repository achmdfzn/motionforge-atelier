import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import {
  ActorBillboard,
  CameraRig,
  CatBillboard,
  PostStack,
  Stage,
  kickOffset,
  pxScale,
  sampleCamera,
  shotAt,
  viewAxisFocus,
  type Word,
} from '../../engine';
import {
  ABU_ACTOR,
  ACTORS,
  abuPosAt,
  actorPositionAt,
  catPoseFor,
  catTalkAt,
  heldPropAnchorsFor,
  poseFor,
} from './cast';
import { DOF, DOF_PARAMS, LIGHT, LOOK, dofTargetForShot, postFor } from './look';
import { DendaKopiSet } from './set';
import { CAMS, FPS, KICKS, SHOTS, SUB_STACK, TOTAL_FRAMES, TRANSITIONS } from './shots';
import { PREVIEW_VOICE, WORDS } from './words';

export { SUB_STACK };

const SUB_TOP_PX = 1485;

const SPEAKER_LABEL: Record<string, string> = {
  bangUtoh: 'BANG UTOH',
  arya: 'MAS ARYA',
  rara: 'MBAK RARA',
};

const SPEAKER_COLOR: Record<string, string> = {
  bangUtoh: '#fde047',
  arya: '#93c5fd',
  rara: '#fda4af',
};

export type SubtitleChunk = {
  speakerId: string;
  speaker: string;
  text: string;
  from: number;
  to: number;
};

/**
 * Bangun daftar chunk subtitle `SUB_STACK = 'label-above'` (maks 3 kata per chunk,
 * pecah otomatis saat ganti pembicara atau jeda antar-kalimat, bebas tumpang-tindih).
 */
export function buildSubtitles(
  words: readonly Word[],
  fps = FPS,
  maxWords = 3,
  holdFrames = 6,
  totalFrames = TOTAL_FRAMES,
): SubtitleChunk[] {
  const chunks: SubtitleChunk[] = [];
  let group: Word[] = [];

  const flush = () => {
    if (group.length === 0) return;
    const spkId = group[0]?.speaker ?? 'bangUtoh';
    const from = Math.max(0, Math.round(group[0].start * fps));
    const to = Math.min(totalFrames, Math.round(group[group.length - 1].end * fps) + holdFrames);
    chunks.push({
      speakerId: spkId,
      speaker: SPEAKER_LABEL[spkId] ?? spkId.toUpperCase(),
      text: group.map((w) => w.text).join(' '),
      from,
      to,
    });
    group = [];
  };

  for (const w of words) {
    const spk = w.speaker ?? 'bangUtoh';
    const prev = group[group.length - 1];
    const prevSpk = prev?.speaker ?? spk;
    const gapSec = prev ? w.start - prev.end : 0;
    if (group.length >= maxWords || spk !== prevSpk || gapSec > 0.35) {
      flush();
    }
    group.push(w);
  }
  flush();

  for (let i = 0; i < chunks.length - 1; i++) {
    chunks[i].to = Math.min(chunks[i].to, chunks[i + 1].from);
  }
  return chunks.filter((c) => c.to > c.from);
}

const SUB_CHUNKS = buildSubtitles(WORDS, FPS);

export const DendaKopiLab250rbProduction: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const pose = sampleCamera(CAMS, frame, undefined, { totalFrames: TOTAL_FRAMES });
  const shake = kickOffset(KICKS, frame, pose);
  const shot = shotAt(SHOTS, frame);
  const dofBlur = DOF[shot.id] ?? DOF_PARAMS.blur;
  const focusDist = viewAxisFocus(pose.pos, pose.look, dofTargetForShot(shot.id, pose.look));
  const post = postFor('noon', dofBlur, focusDist, DOF_PARAMS.nearScale);

  const handAnchors = useMemo(
    () => heldPropAnchorsFor(frame, pose.pos),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [frame, pose.pos[0], pose.pos[1], pose.pos[2]],
  );
  const abuPose = useMemo(
    () => ({ ...catPoseFor(frame, pose.pos), talk: catTalkAt(frame) }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [frame, pose.pos[0], pose.pos[1], pose.pos[2]],
  );

  const activeTransition = TRANSITIONS.find(
    (t) => t.type !== 'cut' && t.frames > 0 && frame >= t.at && frame < t.at + t.frames,
  );
  const transitionProgress = activeTransition
    ? Math.max(0, Math.min(1, (frame - activeTransition.at) / activeTransition.frames))
    : 0;

  const sub = SUB_CHUNKS.find((c) => frame >= c.from && frame < c.to) ?? null;
  const s = pxScale(height);
  // SH013 adalah topDownInsert khusus 3D props murni (tanpa kartu 2D di frustum atas meja)
  const show2DCast = shot.id !== 'SH013';

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {PREVIEW_VOICE ? <Audio src={staticFile(PREVIEW_VOICE)} /> : null}
      <ThreeCanvas
        shadows={{ type: THREE.PCFShadowMap }}
        width={width}
        height={height}
        camera={{ fov: pose.fov, position: pose.pos, near: 0.05, far: 800 }}
        gl={{ antialias: true, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true }}
      >
        <CameraRig pose={pose} shake={shake} />
        <Stage light={LIGHT} ground={LOOK.ground} showGround={false} camPos={pose.pos} camLook={pose.look}>
          <DendaKopiSet frame={frame} lightId={shot.light} handAnchors={handAnchors} />

          {show2DCast && (
            <>
              {ACTORS.map((a) => (
                <ActorBillboard
                  key={a.id}
                  actor={a.preset}
                  overrides={a.overrides}
                  position={actorPositionAt(a.id, frame)}
                  faceTo={pose.pos}
                  pose={poseFor(a.id, frame, pose.pos)}
                  height={a.height}
                  groundY={a.groundY}
                  tiltComp
                  castShadow={LIGHT.card.castShadow}
                  blobColor={LIGHT.card.blob}
                />
              ))}

              <CatBillboard
                cat={ABU_ACTOR.preset}
                position={abuPosAt(frame)}
                faceTo={pose.pos}
                pose={abuPose}
                height={ABU_ACTOR.height}
                groundY={ABU_ACTOR.groundY}
                tiltComp
                castShadow={LIGHT.card.castShadow}
                blobColor={LIGHT.card.blob}
              />
            </>
          )}
        </Stage>
        <PostStack params={post} />
      </ThreeCanvas>

      {activeTransition ? (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            backgroundColor: activeTransition.type === 'flash' ? '#fffdf5' : '#0b0a0c',
            opacity: activeTransition.type === 'wipe' ? 1 : 1 - transitionProgress,
            clipPath:
              activeTransition.type === 'wipe'
                ? `inset(0 0 0 ${Math.round(transitionProgress * 100)}%)`
                : undefined,
          }}
        />
      ) : null}

      {/* Zona subtitle bersih 9:16 (SUB_STACK = 'label-above', y = 1485..1690 px, ZERO 2D HUD) */}
      {sub ? (
        <div
          style={{
            position: 'absolute',
            top: SUB_TOP_PX * s,
            left: 36 * s,
            right: 36 * s,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 6 * s,
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              fontFamily: 'system-ui, Segoe UI, sans-serif',
              fontWeight: 900,
              fontSize: 28 * s,
              letterSpacing: 1.5 * s,
              color: SPEAKER_COLOR[sub.speakerId] ?? '#fde047',
              textShadow: `0 ${2 * s}px ${4 * s}px rgba(0,0,0,0.92)`,
            }}
          >
            {sub.speaker}
          </span>
          <span
            style={{
              fontFamily: 'system-ui, Segoe UI, sans-serif',
              fontWeight: 900,
              fontSize: 60 * s,
              lineHeight: 1.08,
              color: '#ffffff',
              textAlign: 'center',
              whiteSpace: 'nowrap',
              WebkitTextStroke: `${3.5 * s}px #14101c`,
              paintOrder: 'stroke fill',
              textShadow: `0 ${4 * s}px ${10 * s}px rgba(0,0,0,0.78)`,
            }}
          >
            {sub.text}
          </span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
