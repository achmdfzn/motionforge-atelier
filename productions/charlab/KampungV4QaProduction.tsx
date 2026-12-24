import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import {
  ActorBillboard,
  CameraRig,
  CatBillboard,
  GRADE_PRESETS,
  KAMPUNG_MODES,
  KAMPUNG_SPOTS,
  KAMPUNG_SPOT_META,
  KampungSet,
  LABIRIN_WALL_TOP_Y,
  POST_HYBRID_25D,
  PostStack,
  Stage,
  topDownInsert,
  type ActorPose,
  type CamPose,
  type CastPresetId,
  type KampungTimeMode,
  type PostParams,
  type Vec3,
} from '../../engine';

type QaSlide = {
  mode: KampungTimeMode;
  pose: CamPose;
  title: string;
  hideLabirin?: boolean;
  fog?: { near: number; far: number };
  actors?: { id: CastPresetId; at: Vec3; height?: number; pose: Partial<ActorPose> }[];
  oyenAt?: Vec3;
};

const P = (pos: Vec3, look: Vec3, fov = 55): CamPose => ({ pos, look, fov, roll: 0 });
const S = KAMPUNG_SPOTS;

export const KAMPUNG_V4_QA_SLIDES: QaSlide[] = [
  // 1-4: Real-life Kampung Expansion
  {
    mode: 'siang',
    pose: P([74, 24, 46], [84, 1.2, 16], 56),
    fog: { near: 90, far: 480 },
    title: '01 EXPANSI SE + LABIRIN (AERIAL SIANG)',
  },
  {
    mode: 'sore',
    pose: P([97.5, 2.2, 3.0], [100.8, 2.0, 16.5], 56),
    title: '02 BALAI RT 04 · WARUNG BU RT · KABEL CATENARY (SORE)',
    actors: [{ id: 'pakUjang', at: S.balaiRt04, height: 1.65, pose: { face: 'happy', stance: 'stand' } }],
  },
  {
    mode: 'siang',
    pose: P([108.9, 1.9, 8.6], [110.4, 1.55, 20.5], 55),
    title: '03 GANG MELATI · RUMAH WARGA · GOT · TONG PILAH (SIANG)',
    actors: [{ id: 'bangUtoh', at: S.gangMelati, height: 1.65, pose: { face: 'happy', stance: 'walk', walkPhase: 0.25 } }],
  },
  {
    mode: 'malam',
    pose: P([-58.5, 2.35, 3.2], [-61.2, 1.9, 16.2], 58),
    title: '04 EXPANSI BARAT (SW) · RUMAH WARGA & KABEL (MALAM)',
  },

  // 5-8: Integrated 3-Level Cardboard Maze (`KG_Labirin_*`)
  {
    mode: 'siang',
    pose: P([51.0, 2.45, 8.4], [57.2, 0.95, 15.8], 56),
    title: '05 LABIRIN ESTABLISHING · GERBANG START & JURI (1.65M SCALE)',
    actors: [
      { id: 'ebot', at: S.labirinJuri, height: 1.65, pose: { face: 'neutral', leftArm: 'hold' } },
      { id: 'dimas', at: S.labirinPenonton, height: 1.65, pose: { face: 'laugh', rightArm: 'hold', rightProp: 'esteh' } },
    ],
  },
  {
    mode: 'siang',
    pose: topDownInsert([59.2, 0.04, 16.2], 8.8, 56),
    title: '06 LABIRIN TOP-DOWN 90° · DENAH PENUH 3 LEVEL (#F59E0B)',
  },
  {
    mode: 'sore',
    pose: P([55.9, 1.55, 13.7], [59.8, 0.78, 17.4], 62),
    title: '07 LABIRIN LORONG · UTOH (1.65M) & OYEN ATAP 0.82M (SORE)',
    actors: [{ id: 'bangUtoh', at: [57.6, 0.04, 14.2], height: 1.65, pose: { face: 'shock', stance: 'walk', walkPhase: 0.2 } }],
    oyenAt: [60.2, LABIRIN_WALL_TOP_Y, 17.2],
  },
  {
    mode: 'siang',
    pose: P([64.6, 1.78, 16.4], [62.1, 0.42, 18.3], 52),
    title: '08 LABIRIN CLOSE-UP · BATA · LAKBAN · FINISH & IKAN ASIN',
    oyenAt: [61.45, 0.04, 18.10],
  },

  // 9-12: Zero-Regression Check on Existing EP02-EP08 Corridors (`hideNames: ['KG_Labirin_']`)
  {
    mode: 'siang',
    hideLabirin: true,
    pose: P([-2.8, 1.9, 6.4], [0.4, 1.35, -0.5], 54),
    title: '09 REGRESI EP02 · WARKOP NGODING 24 JAM (LABIRIN HIDDEN)',
  },
  {
    mode: 'sore',
    hideLabirin: true,
    pose: P([-14.8, 2.0, 7.6], [-12.2, 1.65, 1.8], 55),
    title: '10 REGRESI EP07 · KOS PUTRA RAWA SARI (SORE)',
    actors: [{ id: 'bangUtoh', at: S.kostTerrace, height: 1.65, pose: { face: 'happy' } }],
  },
  {
    mode: 'malam',
    hideLabirin: true,
    pose: P([-10.4, 1.9, 22.2], [-12.0, 1.35, 18.1], 52),
    title: '11 REGRESI EP03/04/08 · AREA PEDAGANG TIO & YUNI (MALAM)',
    actors: [
      {
        id: 'tio',
        at: [S.bakmieTioVendor[0], KAMPUNG_SPOT_META.bakmieTioVendor?.ergonomicBaseY ?? 0.3, S.bakmieTioVendor[2]],
        height: 1.88,
        pose: { face: 'happy', leftArm: 'hold', leftProp: 'sodet', rightArm: 'hold', rightProp: 'bakmie' },
      },
    ],
  },
  {
    mode: 'siang',
    hideLabirin: true,
    pose: P([7.8, 2.5, 22.0], [15.5, 1.4, 13.8], 54),
    title: '12 REGRESI EP05 · PARKIR MOTOR & ANGKOT + HALTE FIK (SIANG)',
  },

  // 13-20: Poles kampung (rumput, langit, dressing) setinggi mata, tanpa menyentuh koridor regresi
  { mode: 'siang', pose: P([6, 1.7, 8.2], [-14, 2.2, 3], 55), title: '13 JL. RAWA SARI RAYA · KE BARAT (SIANG)' },
  { mode: 'siang', pose: P([6.2, 1.7, 12.6], [-6, 1.3, 23], 58), title: '14 TAMAN & LAPANGAN SEBERANG WARKOP (SIANG)' },
  { mode: 'siang', pose: P([8, 1.8, -17.5], [-20, 1.8, -18], 55), title: '15 JL. KAMPUNG 2 (SIANG)' },
  { mode: 'siang', pose: P([1, 1.8, 22.6], [22, 1.6, 28], 58), title: '16 LAHAN HIJAU SELATAN-TIMUR (SIANG)' },
  { mode: 'siang', pose: P([-8, 1.7, 9.8], [-12.5, 1.2, 17.5], 56), title: '17 AREA PEDAGANG DARI JALAN (SIANG)' },
  { mode: 'siang', pose: P([-113.3, 1.8, -19.5], [-116, 2.2, -30], 60), title: '18 MUSALA & TAMAN (SIANG)' },
  { mode: 'sore', pose: P([-28.5, 1.8, -15.2], [-10, 1.8, -20], 58), title: '19 BELAKANG RUMAH WARGA (SORE)' },
  { mode: 'siang', pose: P([-2, 11, 34], [-6, 0.5, 6], 52), title: '20 PUSAT KAMPUNG DARI UDARA RENDAH (SIANG)', fog: { near: 60, far: 480 } },
];

const dist = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

export const KampungV4QaProduction: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = KAMPUNG_V4_QA_SLIDES[Math.min(KAMPUNG_V4_QA_SLIDES.length - 1, Math.max(0, frame))];
  const base = KAMPUNG_MODES[s.mode].light;
  const light = s.fog ? { ...base, fog: { ...base.fog, ...s.fog } } : base;
  const post: PostParams = {
    ...POST_HYBRID_25D,
    ink: { ...POST_HYBRID_25D.ink, fogColor: light.fog.color, fogNear: light.fog.near, fogFar: light.fog.far },
    blur: 0,
    focus: dist(s.pose.pos, s.pose.look),
    grade: GRADE_PRESETS[s.mode === 'siang' ? 'noon' : s.mode === 'malam' ? 'night' : 'amber'],
  };

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <ThreeCanvas
        shadows={{ type: THREE.PCFShadowMap }}
        width={width}
        height={height}
        camera={{ fov: s.pose.fov, position: s.pose.pos, near: 0.1, far: 900 }}
      >
        <CameraRig pose={s.pose} />
        <Stage light={light} showGround={false} camPos={s.pose.pos} camLook={s.pose.look}>
          <KampungSet mode={s.mode} hideNames={s.hideLabirin ? ['KG_Labirin_'] : undefined} />
          {(s.actors ?? []).map((a, i) => (
            <ActorBillboard
              key={`${a.id}-${i}`}
              actor={a.id}
              position={a.at}
              faceTo={s.pose.pos}
              height={a.height ?? 1.65}
              castShadow={light.card.castShadow}
              blobColor={light.card.blob}
              pose={{ face: 'happy', blink: 0, stance: 'stand', view: 'front', ...a.pose } as ActorPose}
            />
          ))}
          {s.oyenAt ? (
            <CatBillboard
              cat="oyen"
              position={s.oyenAt}
              faceTo={s.pose.pos}
              height={0.46}
              castShadow={light.card.castShadow}
              blobColor={light.card.blob}
              pose={{ face: 'smug', stance: 'sit', pawRaise: 'none', tailPhase: 0.7 }}
            />
          ) : null}
        </Stage>
        <PostStack params={post} />
      </ThreeCanvas>
      <div
        style={{
          position: 'absolute',
          left: 28 * (height / 1080),
          right: 28 * (height / 1080),
          bottom: 20 * (height / 1080),
          padding: `${10 * (height / 1080)}px ${20 * (height / 1080)}px`,
          borderRadius: 12 * (height / 1080),
          background: 'rgba(15,20,32,0.84)',
          border: `${2 * (height / 1080)}px solid rgba(245,158,11,0.78)`,
          color: '#fbbf24',
          fontFamily: 'system-ui, sans-serif',
          fontSize: 22 * (height / 1080),
          fontWeight: 900,
          display: 'flex',
          justifyContent: 'space-between',
        }}
      >
        <span>{s.title}</span>
        <span style={{ color: '#f8fafc' }}>{`FRAME ${String(frame).padStart(2, '0')} · ${s.mode.toUpperCase()}`}</span>
      </div>
    </AbsoluteFill>
  );
};
