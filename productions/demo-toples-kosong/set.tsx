import React from 'react';
import { WarkopSet, type NamedBox, type Vec3 } from '../../engine';

/**
 * Set demo `demo-toples-kosong` (Atelier v4.0). Kontrak spasial dari `direction/DEMO-DIRECTION.md` §05.
 * Toples kerupuk bawaan GLB (`WK_KerupukJar`, `WK_KerupukLid`, `WK_Kerupuk_1.*`) disembunyikan; toples kosong
 * `ToplesKerupuk3D` dipasang di dekat tepi depan konter agar terjangkau tangan Bang Utoh.
 */
export const DEMO_TOPLES_KOSONG_SPOTS = {
  /** Kaki Bang Utoh di sisi pembeli konter. */
  utoh: [-0.66, 0, -0.8] as Vec3,
  /** Alas toples di atas konter (counter top y = 0,97 m, tepi depan z = -1,09). */
  jar: [-0.36, 0.97, -1.22] as Vec3,
};

/** Tinggi tutup toples tertutup di atas alas (lokal `ToplesKerupuk3D`). */
export const JAR_LID_Y = 0.275;

/** AABB kunci untuk audit spasial (diukur dari `public/sets/warkop.boxes.json`). */
export const DEMO_TOPLES_KOSONG_OBSTACLES: NamedBox[] = [
  { name: 'WK_CounterTop', min: [-2.34, 0.9, -1.95], max: [2.34, 0.97, -1.09] },
  { name: 'WK_CounterCup_0.18', min: [0.128, 0.97, -1.392], max: [0.232, 1.09, -1.288] },
];

export const SetPieces: React.FC<{ lightId?: string }> = ({ lightId = 'noon' }) => {
  return <WarkopSet lightId={lightId} hideNames={['WK_Kerupuk']} />;
};
