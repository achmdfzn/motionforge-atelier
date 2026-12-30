import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import {
  ActorBillboard,
  CameraRig,
  DrinkCup3D,
  PostStack,
  Stage,
  actorHandWorldPos,
  kickOffset,
  pxScale,
  sampleCamera,
  shotAt,
  viewAxisFocus,
  type Shot,
  type Word,
} from '../../engine';
import { ACTORS, poseFor } from './cast';
import { LOOK, lightFor, postFor } from './look';
import { SetPieces } from './set';
import { CAMS, DOF, DOF_TARGET, FPS, KICKS, SHOTS } from './shots';
import { PREVIEW_VOICE, WORDS } from './words';

/** Zona subtitle vertikal 9:16 standar studio (`SUB_STACK = 'label-above'`, `y = 1485..1690` @1920; ZERO 2D HUD). */
export const SUB_STACK = 'label-above' as const;
const SUB_TOP_PX = 1485;
const SPEAKER_LABEL: Record<string, string> = {
  bangUtoh: 'BANG UTOH',
  rara: 'MBAK RARA',
};

export type StarterSubChunk = { speaker: string; text: string; from: number; to: number };

/** Subtitle mati di ekor loop: tidak ada chunk yang tampil pada 15 frame terakhir. */
const SUB_TAIL_FRAMES = 15;
/** Chunk lebih pendek dari ini tidak terbaca, jadi digabung ke chunk sebelumnya bila aman. */
const SUB_MIN_FRAMES = 10;

/**
 * Bangun daftar chunk subtitle (maks. `maxWords` kata, tanpa tumpang-tindih).
 * Pecah saat ganti pembicara, jeda > 0,35 dtk, tanda baca, dan ganti shot; berhenti di akhir shot dan sebelum ekor loop.
 */
export function buildStarterSubtitles(
  words: readonly Word[],
  fps = FPS,
  maxWords = 3,
  holdFrames = 7,
  shots: readonly Shot[] = SHOTS,
): StarterSubChunk[] {
  const speakerOf = (w: Word) => w.speaker ?? 'bangUtoh';
  const fromOf = (g: readonly Word[]) => Math.round(g[0].start * fps);
  const shotOf = (g: readonly Word[]) => shotAt(shots as Shot[], fromOf(g));
  const lastFrame = shots[shots.length - 1].to - SUB_TAIL_FRAMES;

  const groups: Word[][] = [];
  for (const w of words) {
    const group = groups[groups.length - 1];
    const prev = group?.[group.length - 1];
    const fits =
      prev !== undefined &&
      group.length < maxWords &&
      speakerOf(prev) === speakerOf(w) &&
      w.start - prev.end <= 0.35 &&
      !/[.,!?:;…]["'”’)]*$/.test(prev.text) &&
      shotOf(group) === shotOf([w]);
    if (fits) group.push(w);
    else groups.push([w]);
  }

  const toOf = (i: number) => {
    const g = groups[i];
    const end = Math.round(g[g.length - 1].end * fps) + holdFrames;
    const next = i + 1 < groups.length ? fromOf(groups[i + 1]) : Infinity;
    return Math.min(end, next, shotOf(g).to, lastFrame);
  };

  // Sisa kata yang terpotong cut (mis. 4 frame) hanya berkedip: tampilkan bersama chunk sebelumnya dalam shot yang sama.
  for (let i = groups.length - 1; i > 0; i--) {
    const [a, b] = [groups[i - 1], groups[i]];
    if (
      toOf(i) - fromOf(b) < SUB_MIN_FRAMES &&
      a.length + b.length <= maxWords &&
      speakerOf(a[0]) === speakerOf(b[0]) &&
      shotOf(a) === shotOf(b)
    ) {
      groups.splice(i - 1, 2, [...a, ...b]);
    }
  }

  return groups
    .map((g, i) => {
      const spk = speakerOf(g[0]);
      return { speaker: SPEAKER_LABEL[spk] ?? spk.toUpperCase(), text: g.map((w) => w.text).join(' '), from: fromOf(g), to: toOf(i) };
    })
    .filter((c) => c.to > c.from);
}

const SUB_CHUNKS = buildStarterSubtitles(WORDS, FPS);

export const StarterProduction: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const pose = sampleCamera(CAMS, frame);
  const shake = kickOffset(KICKS, frame, pose);
  const shot = shotAt(SHOTS, frame);
  const light = lightFor(shot.light);
  const focus = viewAxisFocus(pose.pos, pose.look, DOF_TARGET[shot.id] ?? pose.look);
  const post = postFor(shot.light, DOF[shot.id] ?? 0, focus);
  const sub = SUB_CHUNKS.find((c) => frame >= c.from && frame < c.to) ?? null;
  const s = pxScale(height);

  const utohActor = ACTORS[0];
  const utohPose = poseFor('bangUtoh', frame, pose.pos);
  const utohCupPos =
    utohPose.rightArm === 'hold'
      ? actorHandWorldPos('bangUtoh', utohPose, 1, utohActor.base, pose.pos, utohActor.height ?? 1.96, {
          seatRadius: utohActor.seatRadius,
          forwardOffset: 0.045,
        })
      : null;

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {PREVIEW_VOICE ? <Audio src={staticFile(PREVIEW_VOICE)} /> : null}
      <ThreeCanvas
        shadows={{ type: THREE.PCFShadowMap }}
        width={width}
        height={height}
        camera={{ fov: pose.fov, position: pose.pos, near: 0.1, far: 800 }}
      >
        <CameraRig pose={pose} shake={shake} />
        <Stage light={light} ground={LOOK.ground} showGround={false} camPos={pose.pos} camLook={pose.look} sunAnchor={sampleCamera(CAMS, shot.from)}>
          <SetPieces lightId={shot.light} />
          {/* Lampu bohlam praktis warkop (menguji uLocalLight Reinhard soft-clamp tanpa over-bloom!) */}
          <pointLight position={[0, 2.35, -0.55]} color="#ffd58c" intensity={shot.light === 'amber' ? 3.2 : 1.4} distance={9} decay={1.6} />

          {ACTORS.map((a) => {
            const p = a.id === 'bangUtoh' ? utohPose : poseFor(a.id, frame, pose.pos);
            return (
              <ActorBillboard
                key={a.id}
                actor={a.preset}
                overrides={a.overrides}
                position={a.base}
                faceTo={pose.pos}
                pose={p}
                height={a.height}
                seatRadius={a.seatRadius}
                castShadow={light.card.castShadow}
                blobColor={light.card.blob}
              />
            );
          })}

          {utohCupPos ? <DrinkCup3D position={utohCupPos} /> : null}
        </Stage>
        <PostStack params={post} />
      </ThreeCanvas>

      {/* Zona subtitle bersih 9:16 (SUB_STACK = 'label-above', tanpa kotak HUD 2D) */}
      {sub ? (
        <div
          style={{
            position: 'absolute',
            top: SUB_TOP_PX * s,
            left: 0,
            right: 0,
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
              color: '#fde047',
              textShadow: `0 ${2 * s}px ${4 * s}px rgba(0,0,0,0.9)`,
            }}
          >
            {sub.speaker}
          </span>
          <span
            style={{
              fontFamily: 'system-ui, Segoe UI, sans-serif',
              fontWeight: 900,
              fontSize: 64 * s,
              lineHeight: 1.08,
              color: '#ffffff',
              whiteSpace: 'nowrap',
              WebkitTextStroke: `${3.5 * s}px #14101c`,
              paintOrder: 'stroke fill',
              textShadow: `0 ${4 * s}px ${10 * s}px rgba(0,0,0,0.75)`,
            }}
          >
            {sub.text}
          </span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
