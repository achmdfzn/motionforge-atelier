import React, { useMemo } from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import {
  ASPECT_9_16,
  ActorBillboard,
  CameraRig,
  CatBillboard,
  PostStack,
  Stage,
  actorHandWorldPos,
  projectPoint,
  viewAxisFocus,
  type Vec3,
} from '../../engine';
import type { ProductionMeta } from '../types';
import { THUMB_CAST } from './cast';
import { DOF_PARAMS, LIGHT, LOOK, postFor } from './look';
import { DendaKopiSet } from './set';
import { THUMB_CAM } from './shots';

export const THUMB_WIDTH = 1080;
export const THUMB_HEIGHT = 1920;

/** Titik fokus dunia antara cakar kanan Mpus Abu dan gelas kopi terguling (`SPEC.md` §6.4). */
export const THUMB_FOCAL_WORLD: Vec3 = [2.72, 0.81, -2.35];

export function computeThumbFocalPx(): { x: number; y: number } {
  const ndc = projectPoint(THUMB_CAM, THUMB_FOCAL_WORLD, ASPECT_9_16);
  return {
    x: (ndc.x * 0.5 + 0.5) * THUMB_WIDTH,
    y: (0.5 - ndc.y * 0.5) * THUMB_HEIGHT,
  };
}

export const dendaKopiLab250rbThumbMeta: ProductionMeta = {
  id: 'denda-kopi-lab-250rb-thumb',
  title: 'Thumbnail 9:16 & 4:5 — Kopi 12RB, Denda 250RB! (Mpus Abu)',
  width: THUMB_WIDTH,
  height: THUMB_HEIGHT,
  fps: 30,
  durationInFrames: 1,
};

/**
 * Thumbnail komposit 9:16 (1080x1920) aman 4:5 center-crop (`y = 285..1635`) & UI 4 platform (`x < 920`, `y = 295..1630`).
 * Mengikuti kontrak 5-elemen `THUMBNAIL-DIRECTION.md` tanpa memakai ulang `ShortsThumbOverlay`.
 */
export const DendaKopiLab250rbThumbProduction: React.FC = () => {
  const { width, height } = useVideoConfig();

  const focusDist = useMemo(
    () => viewAxisFocus(THUMB_CAM.pos, THUMB_CAM.look, [2.42, 0.95, -2.28]),
    [],
  );
  const post = useMemo(
    () => postFor('noon', 0.14, focusDist, DOF_PARAMS.nearScale),
    [focusDist],
  );

  const handAnchors = useMemo(() => {
    const utoh = THUMB_CAST.bangUtoh;
    const arya = THUMB_CAST.arya;
    const lh = actorHandWorldPos('bangUtoh', utoh.pose, -1, utoh.position, THUMB_CAM.pos, utoh.height, {
      tiltComp: true,
      forwardOffset: 0.02,
    });
    const rh = actorHandWorldPos('bangUtoh', utoh.pose, 1, utoh.position, THUMB_CAM.pos, utoh.height, {
      tiltComp: true,
      forwardOffset: 0.02,
    });
    const aryaRh = actorHandWorldPos('arya', arya.pose, 1, arya.position, THUMB_CAM.pos, arya.height, {
      tiltComp: true,
      forwardOffset: 0.035,
    });
    const fwdX = arya.position[0] - THUMB_CAM.pos[0];
    const fwdZ = arya.position[2] - THUMB_CAM.pos[2];
    const fwdLen = Math.hypot(fwdX, fwdZ) || 1;
    const rightX = -fwdZ / fwdLen;
    const rightZ = fwdX / fwdLen;
    const aryaCamYaw = Math.atan2(THUMB_CAM.pos[0] - arya.position[0], THUMB_CAM.pos[2] - arya.position[2]);
    const utohYawRad = ((utoh.pose.yawDeg ?? 0) * Math.PI) / 180;
    return {
      kardusMie: {
        position: [(lh[0] + rh[0]) * 0.5, (lh[1] + rh[1]) * 0.5 - 0.25, (lh[2] + rh[2]) * 0.5] as Vec3,
        rotation: [0, utohYawRad * 0.5, 0] as Vec3,
      },
      diegeticNote: {
        position: [aryaRh[0] + rightX * 0.075, aryaRh[1] + 0.015, aryaRh[2] + rightZ * 0.075] as Vec3,
        rotation: [0, aryaCamYaw, 0] as Vec3,
      },
    };
  }, []);

  const focal = useMemo(() => computeThumbFocalPx(), []);

  // Panah kuning melengkung pendek turun lewat celah tengah bersih menuju fokus Mpus Abu & gelas kopi
  const tipX = Math.max(505, Math.min(585, focal.x - 52));
  const tipY = Math.max(915, Math.min(1005, focal.y - 95));
  const ctrlX = 492;
  const ctrlY = 785;
  const shaftEndX = tipX - 14;
  const shaftEndY = tipY - 24;

  const dx = tipX - ctrlX;
  const dy = tipY - ctrlY;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const headBaseX = tipX - ux * 42;
  const headBaseY = tipY - uy * 42;
  const arrowHeadPoints = [
    `${tipX.toFixed(1)},${tipY.toFixed(1)}`,
    `${(headBaseX + nx * 26).toFixed(1)},${(headBaseY + ny * 26).toFixed(1)}`,
    `${(headBaseX - nx * 26).toFixed(1)},${(headBaseY - ny * 26).toFixed(1)}`,
  ].join(' ');

  // Bintang kuning 5-sudut (gaya thumbnail video kemarin)
  const starPath = (cx: number, cy: number, outerR: number, innerR: number) => {
    const pts: string[] = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <AbsoluteFill style={{ backgroundColor: '#1a2234' }}>
      {/* Elemen 5: Panggung 3D & karakter 2.5D ter-ground nyata */}
      <ThreeCanvas
        shadows={{ type: THREE.PCFShadowMap }}
        width={width}
        height={height}
        camera={{ fov: THUMB_CAM.fov, position: THUMB_CAM.pos, near: 0.05, far: 800 }}
        gl={{ antialias: true, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true }}
        style={{ width, height }}
      >
        <CameraRig pose={THUMB_CAM} />
        <Stage light={LIGHT} ground={LOOK.ground} showGround={false} camPos={THUMB_CAM.pos} camLook={THUMB_CAM.look}>
          <DendaKopiSet
            frame={0}
            lightId="noon"
            handAnchors={handAnchors}
            propStates={{
              kardusMie: 'open-held',
              drinkCup: 'tipped-desk',
              diegeticNote: 'held',
              calculatorPhone: 'none',
              showCoffeeSpill: true,
            }}
          />

          <ActorBillboard
            actor={THUMB_CAST.bangUtoh.preset}
            position={THUMB_CAST.bangUtoh.position}
            faceTo={THUMB_CAM.pos}
            pose={THUMB_CAST.bangUtoh.pose}
            height={THUMB_CAST.bangUtoh.height}
            groundY={0}
            tiltComp
            castShadow={LIGHT.card.castShadow}
            blobColor={LIGHT.card.blob}
          />

          <ActorBillboard
            actor={THUMB_CAST.arya.preset}
            position={THUMB_CAST.arya.position}
            faceTo={THUMB_CAM.pos}
            pose={THUMB_CAST.arya.pose}
            height={THUMB_CAST.arya.height}
            groundY={0}
            tiltComp
            castShadow={LIGHT.card.castShadow}
            blobColor={LIGHT.card.blob}
          />

          <CatBillboard
            cat={THUMB_CAST.abu.preset}
            position={THUMB_CAST.abu.position}
            faceTo={THUMB_CAM.pos}
            pose={THUMB_CAST.abu.pose}
            height={THUMB_CAST.abu.height}
            groundY={THUMB_CAST.abu.groundY}
            tiltComp
            castShadow={LIGHT.card.castShadow}
            blobColor={LIGHT.card.blob}
          />
        </Stage>
        <PostStack params={post} />
      </ThreeCanvas>

      {/* Overlay SVG 5-elemen aman 4 platform (x < 920 px, y ∈ [295, 1630]) */}
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        <svg
          viewBox="0 0 1080 1920"
          width="100%"
          height="100%"
          xmlns="http://www.w3.org/2000/svg"
          style={{ display: 'block' }}
        >
          <defs>
            <linearGradient id="dklThumbGold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF270" />
              <stop offset="48%" stopColor="#FFD833" />
              <stop offset="100%" stopColor="#F2A911" />
            </linearGradient>
            <linearGradient id="dklThumbRed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D9383A" />
              <stop offset="100%" stopColor="#B11F24" />
            </linearGradient>
            <linearGradient id="dklThumbTopShade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1B1018" stopOpacity="0.42" />
              <stop offset="68%" stopColor="#1B1018" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#1B1018" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="dklThumbBottomShade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#180F16" stopOpacity="0" />
              <stop offset="100%" stopColor="#180F16" stopOpacity="0.42" />
            </linearGradient>
            <radialGradient id="dklFocalGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFE14D" stopOpacity="0.55" />
              <stop offset="55%" stopColor="#FFD833" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#FFD833" stopOpacity="0" />
            </radialGradient>
            <filter id="dklHardShadow" x="-15%" y="-15%" width="130%" height="140%">
              <feDropShadow dx="0" dy="8" stdDeviation="3" floodColor="#180C14" floodOpacity="0.62" />
            </filter>
            <filter id="dklPillShadow" x="-15%" y="-20%" width="130%" height="160%">
              <feDropShadow dx="0" dy="7" stdDeviation="4.5" floodColor="#180C14" floodOpacity="0.52" />
            </filter>
            <filter id="dklArrowShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="6" stdDeviation="3.5" floodColor="#180C14" floodOpacity="0.58" />
            </filter>
          </defs>

          <rect x="0" y="0" width="1080" height="620" fill="url(#dklThumbTopShade)" />
          <rect x="0" y="1600" width="1080" height="320" fill="url(#dklThumbBottomShade)" />

          {/* Elemen 3A: Sorot cahaya hangat + sinar lembut di belakang fokus tengah (gaya thumbnail kemarin) */}
          <g opacity="0.22">
            <polygon points={`${focal.x},${focal.y} 160,590 360,590`} fill="#FFF4B8" />
            <polygon points={`${focal.x},${focal.y} 420,590 580,590`} fill="#FFF4B8" />
            <polygon points={`${focal.x},${focal.y} 660,590 840,590`} fill="#FFF4B8" />
          </g>
          <circle cx={focal.x} cy={focal.y} r="175" fill="url(#dklFocalGlow)" />

          {/* Twin bintang kuning di kiri & kanan atas fokus tengah (gaya thumbnail kemarin) */}
          <g filter="url(#dklArrowShadow)">
            <polygon
              points={starPath(332, 748, 34, 15)}
              fill="url(#dklThumbGold)"
              stroke="#21141C"
              strokeWidth="8"
              strokeLinejoin="round"
            />
            <polygon
              points={starPath(632, 748, 34, 15)}
              fill="url(#dklThumbGold)"
              stroke="#21141C"
              strokeWidth="8"
              strokeLinejoin="round"
            />
          </g>

          {/* Elemen 3B: Panah kuning melengkung pendek mengarah ke fokus Mpus Abu & gelas kopi */}
          <g filter="url(#dklArrowShadow)">
            <path
              d={`M 472 645 Q ${ctrlX} ${ctrlY} ${shaftEndX.toFixed(1)} ${shaftEndY.toFixed(1)}`}
              fill="none"
              stroke="#21141C"
              strokeWidth="30"
              strokeLinecap="round"
            />
            <path
              d={`M 472 645 Q ${ctrlX} ${ctrlY} ${shaftEndX.toFixed(1)} ${shaftEndY.toFixed(1)}`}
              fill="none"
              stroke="url(#dklThumbGold)"
              strokeWidth="15"
              strokeLinecap="round"
            />
            <polygon
              points={arrowHeadPoints}
              fill="url(#dklThumbGold)"
              stroke="#21141C"
              strokeWidth="9"
              strokeLinejoin="round"
            />
          </g>

          {/* Elemen 1: Headline kuning-emas 2 baris (terpusat x = 460, y = 340..520) */}
          <g filter="url(#dklHardShadow)">
            <text
              x="460"
              y="416"
              textAnchor="middle"
              fontFamily="'Arial Black', 'Segoe UI Black', 'Impact', sans-serif"
              fontWeight="900"
              fontSize="106"
              letterSpacing="-1.2"
              fill="url(#dklThumbGold)"
              stroke="#21141C"
              strokeWidth="20"
              strokeLinejoin="round"
              paintOrder="stroke fill"
            >
              KOPI 12RB
            </text>
            <text
              x="460"
              y="512"
              textAnchor="middle"
              fontFamily="'Arial Black', 'Segoe UI Black', 'Impact', sans-serif"
              fontWeight="900"
              fontSize="106"
              letterSpacing="-1.2"
              fill="url(#dklThumbGold)"
              stroke="#21141C"
              strokeWidth="20"
              strokeLinejoin="round"
              paintOrder="stroke fill"
            >
              DENDA 250RB!
            </text>
          </g>

          {/* Elemen 2: Pill putih callout (`GARA-GARA MPUS ABU`, x = 170..750, y = 536..610) */}
          <g filter="url(#dklPillShadow)">
            <rect
              x="170"
              y="536"
              width="580"
              height="74"
              rx="37"
              ry="37"
              fill="#FFFDF5"
              stroke="#21141C"
              strokeWidth="9"
            />
            <text
              x="460"
              y="586"
              textAnchor="middle"
              fontFamily="'Arial Black', 'Segoe UI Black', 'Montserrat', sans-serif"
              fontWeight="900"
              fontSize="38"
              letterSpacing="0.8"
              fill="#7A131C"
            >
              GARA-GARA MPUS ABU
            </text>
          </g>

          {/* Elemen 4: Dua badge bawah berdampingan miring tipis (gaya thumbnail kemarin, x = 58..872, y = 1435..1545) */}
          <g filter="url(#dklPillShadow)" transform="rotate(-2.4 258 1488)">
            <rect
              x="58"
              y="1440"
              width="400"
              height="96"
              rx="22"
              ry="22"
              fill="url(#dklThumbRed)"
              stroke="#21141C"
              strokeWidth="9"
            />
            <text
              x="258"
              y="1505"
              textAnchor="middle"
              fontFamily="'Arial Black', 'Segoe UI Black', 'Impact', sans-serif"
              fontWeight="900"
              fontSize="48"
              fill="#FFFDF5"
              stroke="#21141C"
              strokeWidth="7"
              strokeLinejoin="round"
              paintOrder="stroke fill"
            >
              DENDA 250RB
            </text>
          </g>

          <g filter="url(#dklPillShadow)" transform="rotate(2.2 682 1488)">
            <rect
              x="492"
              y="1440"
              width="380"
              height="96"
              rx="22"
              ry="22"
              fill="#231E2A"
              stroke="#21141C"
              strokeWidth="9"
            />
            <text
              x="682"
              y="1505"
              textAnchor="middle"
              fontFamily="'Arial Black', 'Segoe UI Black', 'Impact', sans-serif"
              fontWeight="900"
              fontSize="48"
              fill="#FFFDF5"
            >
              KOPI 12RB
            </text>
            <line
              x1="518"
              y1="1488"
              x2="846"
              y2="1488"
              stroke="#EE3434"
              strokeWidth="12"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
