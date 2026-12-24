import React, { useMemo } from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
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
  WARKOP_SPOTS,
  WarkopSet,
  type CamPose,
  type PostParams,
} from '../../engine';

/**
 * Template Reusable Thumbnail 9:16 (1080x1920) aman 4 platform
 * (YouTube Shorts 2:3, Instagram/TikTok 3:4 Grid, dan Facebook/IG 4:5 Feed y=285..1635).
 * Ekspor `ShortsThumbOverlay`, `CartoonSmokeJet`, dan `MiniCloudPuff` dipakai ulang oleh story baru.
 */

export type SmokeJetSpec = {
  ox: number;
  oy: number;
  tx: number;
  ty: number;
  scale: number;
  opacity?: number;
  tint?: string;
  shade?: string;
  speckColor?: string;
};

/** Semburan asap/uap kartun kerucut + puff awan 5-lobus + bintik gelap halus. */
export const CartoonSmokeJet: React.FC<SmokeJetSpec> = ({
  ox,
  oy,
  tx,
  ty,
  scale,
  opacity = 0.9,
  tint = '#DFDAD2',
  shade = '#C6C0B7',
  speckColor = '#3C3236',
}) => {
  const dx = tx - ox;
  const dy = ty - oy;
  const len = Math.hypot(dx, dy) || 1;
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  const coneW = 36 * scale;
  const r = 46 * scale;

  return (
    <g transform={`translate(${ox}, ${oy}) rotate(${angleDeg})`} opacity={opacity}>
      <path d={`M 0,0 L ${len - r * 0.25},${-coneW * 0.92} L ${len - r * 0.25},${coneW * 0.92} Z`} fill={tint} />
      <path
        d={`M 0,0 L ${len - r * 0.3},${coneW * 0.15} L ${len - r * 0.25},${coneW * 0.92} Z`}
        fill={shade}
        opacity={0.45}
      />
      <g transform={`translate(${len}, 0)`}>
        <circle cx={-r * 0.42} cy={-r * 0.44} r={r * 0.72} fill={tint} />
        <circle cx={-r * 0.36} cy={r * 0.48} r={r * 0.68} fill={shade} opacity={0.55} />
        <circle cx={-r * 0.38} cy={r * 0.44} r={r * 0.64} fill={tint} />
        <circle cx={r * 0.18} cy={-r * 0.56} r={r * 0.78} fill={tint} />
        <circle cx={r * 0.24} cy={r * 0.52} r={r * 0.72} fill={tint} />
        <circle cx={r * 0.52} cy={0} r={r * 0.84} fill={tint} />
        <circle cx={0} cy={0} r={r * 0.88} fill={tint} />
        <circle cx={r * 0.12} cy={-r * 0.34} r={r * 0.44} fill="#F2EFEA" opacity={0.55} />
      </g>
      <circle cx={len * 0.46} cy={-4 * scale} r={3.4 * scale} fill={speckColor} opacity={0.72} />
      <circle cx={len * 0.62} cy={8 * scale} r={4.2 * scale} fill={speckColor} opacity={0.62} />
      <circle cx={len * 0.78} cy={-12 * scale} r={3.0 * scale} fill={speckColor} opacity={0.65} />
      <circle cx={len * 0.96} cy={14 * scale} r={4.5 * scale} fill={speckColor} opacity={0.55} />
      <circle cx={len * 1.1} cy={-18 * scale} r={3.6 * scale} fill={speckColor} opacity={0.52} />
      <circle cx={len * 0.88} cy={-26 * scale} r={2.6 * scale} fill={speckColor} opacity={0.6} />
    </g>
  );
};

/** Mini puff awan melayang terpisah di sekitar sumber uap. */
export const MiniCloudPuff: React.FC<{ cx: number; cy: number; r: number; opacity?: number; tint?: string }> = ({
  cx,
  cy,
  r,
  opacity = 0.72,
  tint = '#E2DDD5',
}) => (
  <g transform={`translate(${cx}, ${cy})`} opacity={opacity}>
    <circle cx={-r * 0.55} cy={r * 0.12} r={r * 0.62} fill={tint} />
    <circle cx={r * 0.52} cy={r * 0.14} r={r * 0.58} fill={tint} />
    <circle cx={0} cy={-r * 0.25} r={r * 0.72} fill={tint} />
    <circle cx={0} cy={r * 0.18} r={r * 0.66} fill={tint} />
    <circle cx={r * 0.12} cy={-r * 0.04} r={r * 0.1} fill="#3C3236" opacity={0.5} />
    <circle cx={-r * 0.28} cy={r * 0.14} r={r * 0.08} fill="#3C3236" opacity={0.45} />
  </g>
);

export type ShortsOverlayProps = {
  line1: string;
  line2: string;
  pillText: string;
  headlineSize?: number;
  pillWidth?: number;
  topOffset?: number;
  fxLayer?: React.ReactNode;
};

/** Overlay headline kuning-emas 2 baris + pill krem-marun aman di 4 platform. */
export const ShortsThumbOverlay: React.FC<ShortsOverlayProps> = ({
  line1,
  line2,
  pillText,
  headlineSize = 106,
  pillWidth = 570,
  topOffset = 0,
  fxLayer,
}) => {
  const line1Y = 388 + topOffset;
  const line2Y = 492 + topOffset;
  const pillH = 78;
  const pillX = (1080 - pillWidth) / 2;
  const pillY = 516 + topOffset;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg
        viewBox="0 0 1080 1920"
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: 'block' }}
      >
        <defs>
          <linearGradient id="shortsHeadlineGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF270" />
            <stop offset="48%" stopColor="#FFD833" />
            <stop offset="100%" stopColor="#F2A911" />
          </linearGradient>
          <linearGradient id="shortsTopShade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B1018" stopOpacity="0.42" />
            <stop offset="68%" stopColor="#1B1018" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#1B1018" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="shortsBottomShade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#180F16" stopOpacity="0" />
            <stop offset="100%" stopColor="#180F16" stopOpacity="0.42" />
          </linearGradient>
          <filter id="shortsHardShadow" x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow dx="0" dy="8" stdDeviation="3" floodColor="#180C14" floodOpacity="0.62" />
          </filter>
          <filter id="shortsPillShadow" x="-15%" y="-20%" width="130%" height="160%">
            <feDropShadow dx="0" dy="7" stdDeviation="4.5" floodColor="#180C14" floodOpacity="0.52" />
          </filter>
        </defs>

        {fxLayer}

        <rect x="0" y="0" width="1080" height="660" fill="url(#shortsTopShade)" />
        <rect x="0" y="1600" width="1080" height="320" fill="url(#shortsBottomShade)" />

        <g filter="url(#shortsHardShadow)">
          <text
            x="540"
            y={line1Y}
            textAnchor="middle"
            fontFamily="'Arial Black', 'Segoe UI Black', 'Impact', sans-serif"
            fontWeight="900"
            fontSize={headlineSize}
            letterSpacing="-1.2"
            fill="url(#shortsHeadlineGold)"
            stroke="#21141C"
            strokeWidth="20"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            {line1}
          </text>
          <text
            x="540"
            y={line2Y}
            textAnchor="middle"
            fontFamily="'Arial Black', 'Segoe UI Black', 'Impact', sans-serif"
            fontWeight="900"
            fontSize={headlineSize}
            letterSpacing="-1.2"
            fill="url(#shortsHeadlineGold)"
            stroke="#21141C"
            strokeWidth="20"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            {line2}
          </text>
        </g>

        <g filter="url(#shortsPillShadow)">
          <rect
            x={pillX}
            y={pillY}
            width={pillWidth}
            height={pillH}
            rx={pillH / 2}
            ry={pillH / 2}
            fill="#FFF7E8"
            stroke="#21141C"
            strokeWidth="9"
          />
          <text
            x="540"
            y={pillY + 53}
            textAnchor="middle"
            fontFamily="'Arial Black', 'Segoe UI Black', 'Montserrat', sans-serif"
            fontWeight="900"
            fontSize="41"
            letterSpacing="0.8"
            fill="#7A131C"
          >
            {pillText}
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const TEMPLATE_CAM: CamPose = {
  pos: [-1.1, 1.32, 3.2],
  look: [-1.25, 1.15, 0.3],
  fov: 52,
  roll: 0,
};

/** Komposisi template 1-frame bersih tanpa ketergantungan folder story lama. */
export const ShortsThumbnailsProduction: React.FC = () => {
  const { width, height } = useVideoConfig();
  const baseLight = useMemo(
    () => ({
      ...LIGHTS.noon,
      tone: { ...LIGHTS.noon.tone, localLight: 1.0 },
      card: { ...LIGHTS.noon.card, castShadow: true },
    }),
    [],
  );
  const post: PostParams = useMemo(
    () => ({
      ...POST_HYBRID_25D,
      blur: 0.12,
      focus: 2.9,
      grade: GRADE_PRESETS.noon,
    }),
    [],
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#1a2234' }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{ fov: TEMPLATE_CAM.fov, near: 0.05, far: 120, position: TEMPLATE_CAM.pos }}
        gl={{ antialias: true, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true }}
        style={{ width, height }}
      >
        <CameraRig pose={TEMPLATE_CAM} />
        <Stage
          light={baseLight}
          ground="#d9c59b"
          showGround={false}
          camPos={TEMPLATE_CAM.pos}
          camLook={TEMPLATE_CAM.look}
        >
          <WarkopSet />
          <ActorBillboard
            actor="bangUtoh"
            position={[-0.95, 0.02, 0.55]}
            faceTo={TEMPLATE_CAM.pos}
            height={1.9}
            pose={{
              face: 'shock',
              stance: 'stand',
              view: 'front',
              leftArm: 'raise',
              rightArm: 'raise',
              facing: -0.15,
              fx: 'shock',
            }}
            castShadow={baseLight.card.castShadow}
            blobColor={baseLight.card.blob}
          />
          <CatBillboard
            cat="oyen"
            position={WARKOP_SPOTS.laptopTable}
            faceTo={TEMPLATE_CAM.pos}
            height={0.48}
            pose={{
              face: 'smug',
              stance: 'sit',
              facing: 0.18,
              pawRaise: 'left',
            }}
            castShadow={baseLight.card.castShadow}
            blobColor={baseLight.card.blob}
          />
        </Stage>
        <PostStack params={post} />
      </ThreeCanvas>

      <ShortsThumbOverlay line1="TEMPLATE" line2="SHORTS 9:16" pillText="4-PLATFORM SAFE" topOffset={15} />
    </AbsoluteFill>
  );
};
