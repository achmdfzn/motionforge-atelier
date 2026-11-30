import React from 'react';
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
  sampleCamera,
  shotAt,
  viewAxisFocus,
  type Word,
} from '../../engine';
import { ACTORS, OYEN_HEIGHT, actorPositionAt, oyenPoseAt, oyenPositionAt, poseFor, setStateAt } from './cast';
import { LOOK, PRACTICALS, lightFor, postFor } from './look';
import { SetPieces } from './set';
import { CAMS, DOF, DOF_TARGET, FPS, KICKS, SHOTS, TOTAL_FRAMES } from './shots';
import { EP06_LOOP_CUT_FRAME, PREVIEW_VOICE, WORDS } from './words';

export const SUB_CHUNK = { maxWords: 3, maxChars: 22, gapFrames: 6, holdFrames: 8, minFrames: 10 } as const;
export const SUB_LAYOUT_DEFAULT = { top: 1495, labelPx: 28, textPx: 60, gapPx: 6 } as const;

type SubChunk = { speaker: string; tokens: string[]; from: number; to: number };

function buildSubtitleChunks(words: readonly Word[], fps: number, shotCuts: readonly number[]): SubChunk[] {
  const groups: { speaker: string; idx: number[] }[] = [];
  words.forEach((w, i) => {
    const g = groups[groups.length - 1];
    const prevI = g ? g.idx[g.idx.length - 1] : -1;
    const prev = prevI >= 0 ? words[prevI] : undefined;
    const chars = g ? g.idx.reduce((n, k) => n + words[k].text.length + 1, 0) + w.text.length : 0;
    const split =
      !g ||
      !prev ||
      prev.speaker !== w.speaker ||
      /[.,!?…]$/.test(prev.text) ||
      Math.round(w.start * fps) - Math.round(prev.end * fps) > SUB_CHUNK.gapFrames ||
      g.idx.length >= SUB_CHUNK.maxWords ||
      chars > SUB_CHUNK.maxChars;
    if (split) groups.push({ speaker: w.speaker ?? '', idx: [i] });
    else g.idx.push(i);
  });

  const chunks: SubChunk[] = groups.map((g) => {
    const first = words[g.idx[0]];
    const last = words[g.idx[g.idx.length - 1]];
    const from = Math.round(first.start * fps);
    const to = Math.max(Math.round(last.end * fps) + SUB_CHUNK.holdFrames, from + SUB_CHUNK.minFrames);
    return { speaker: g.speaker, tokens: g.idx.map((k) => words[k].text), from, to };
  });

  for (let i = 0; i < chunks.length; i++) {
    const cur = chunks[i];
    const nxt = chunks[i + 1];
    if (nxt) cur.to = Math.min(cur.to, nxt.from);
    for (const sc of shotCuts) {
      if (sc > cur.from + 4 && sc < cur.to) cur.to = sc;
    }
    if (cur.to > EP06_LOOP_CUT_FRAME) cur.to = EP06_LOOP_CUT_FRAME;
  }
  return chunks.filter((c) => c.to > c.from);
}

const EP06_SUBS = buildSubtitleChunks(
  WORDS,
  FPS,
  SHOTS.map((s) => s.from),
);

const SPEAKER_LABEL: Record<string, string> = {
  bangUtoh: 'BANG UTOH',
  buSiti: 'BU SITI',
  dimas: 'BANG DIMAS',
  ebot: 'EBOT',
  arya: 'MAS ARYA',
  oyen: 'SI OYEN',
};

const PracticalLights: React.FC = () => (
  <group name="EP06_Practicals">
    {PRACTICALS.map((p) => (
      <pointLight
        key={p.name}
        position={p.position}
        color={p.color}
        intensity={p.intensity}
        distance={p.distance}
        decay={p.decay}
      />
    ))}
  </group>
);

export const Ep06LelangLaptopUtohProduction: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const pose = sampleCamera(CAMS, frame, undefined, { totalFrames: TOTAL_FRAMES });
  const shake = kickOffset(KICKS, frame, pose);
  const shot = shotAt(SHOTS, frame);
  const light = lightFor(shot.light);
  const post = postFor(DOF[shot.id] ?? 0, viewAxisFocus(pose.pos, pose.look, DOF_TARGET[shot.id] ?? pose.look));
  const setState = setStateAt(frame);

  const s = height / 1920;
  const sub = frame >= EP06_LOOP_CUT_FRAME ? null : (EP06_SUBS.find((c) => frame >= c.from && frame < c.to) ?? null);
  // Papan pilihan A/B/C diposisikan bersih di atas zona SUB_STACK (1485-1690px) sehingga subtitle tetap konsisten di top=1495
  const subTop = SUB_LAYOUT_DEFAULT.top;
  const oyenPos = oyenPositionAt();
  const oyenPose = oyenPoseAt(frame);

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {PREVIEW_VOICE ? <Audio src={staticFile(PREVIEW_VOICE)} /> : null}
      <ThreeCanvas
        shadows={{ type: THREE.PCFShadowMap }}
        width={width}
        height={height}
        camera={{ fov: pose.fov, position: pose.pos, near: 0.08, far: 400 }}
      >
        <CameraRig pose={pose} shake={shake} />
        <Stage light={light} ground={LOOK.ground} showGround={false} camPos={pose.pos} camLook={pose.look}>
          <SetPieces state={setState} />
          <PracticalLights />
          {ACTORS.map((a) => {
            const p = actorPositionAt(a.id, frame);
            const ap = poseFor(a.id, frame, pose.pos);
            if (!p || !ap) return null;
            return (
              <ActorBillboard
                key={a.id}
                actor={a.preset}
                position={p}
                faceTo={pose.pos}
                height={a.height}
                pose={ap}
                seatRadius={a.id === 'dimas' ? 0.16 : undefined}
                tiltComp
                castShadow={light.card.castShadow}
                blobColor={light.card.blob}
              />
            );
          })}
          {shot.id !== 'b5-oyen-topdown' ? (
            <CatBillboard
              cat="oyen"
              position={oyenPos}
              faceTo={pose.pos}
              height={OYEN_HEIGHT}
              pose={oyenPose}
              tiltComp
              castShadow={light.card.castShadow}
              blobColor={light.card.blob}
            />
          ) : null}
        </Stage>
        <PostStack params={post} />
      </ThreeCanvas>

      {/* Subtitle putih polos (label-above, zona aman 1485-1690px, mati di 15f ekor loop) */}
      {sub ? (
        <div
          style={{
            position: 'absolute',
            left: Math.round(72 * s),
            right: Math.round(140 * s),
            top: Math.round(subTop * s),
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: Math.round(SUB_LAYOUT_DEFAULT.gapPx * s),
            pointerEvents: 'none',
            textAlign: 'center',
          }}
        >
          <span
            style={{
              fontFamily: 'system-ui, Segoe UI, sans-serif',
              fontSize: Math.round(SUB_LAYOUT_DEFAULT.labelPx * s),
              fontWeight: 900,
              letterSpacing: 1.4 * s,
              color: '#fef08a',
              WebkitTextStroke: `${4 * s}px #14121f`,
              paintOrder: 'stroke fill',
              textShadow: `0 ${2 * s}px ${6 * s}px rgba(0,0,0,0.85)`,
            }}
          >
            {SPEAKER_LABEL[sub.speaker] ?? sub.speaker.toUpperCase()}
          </span>
          <span
            style={{
              fontFamily: 'system-ui, Segoe UI, sans-serif',
              fontSize: Math.round(SUB_LAYOUT_DEFAULT.textPx * s),
              fontWeight: 900,
              lineHeight: 1.08,
              color: '#ffffff',
              WebkitTextStroke: `${6 * s}px #14121f`,
              paintOrder: 'stroke fill',
              textShadow: `0 ${3 * s}px ${10 * s}px rgba(0,0,0,0.9)`,
            }}
          >
            {sub.tokens.join(' ')}
          </span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
