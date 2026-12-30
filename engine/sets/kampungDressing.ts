import type { Vec3 } from '../core/easing';
import type { NamedBox } from '../core/spatial';
import { matchesHideName } from './boxes';
import { BUNTING, NODE_SHIFTS, PLINTHS, PROPS, WALL_OPENINGS } from './kampungDressing.data';

/**
 * Data murni (tanpa three/React) dressing & koreksi runtime `<KampungSet />`: aman dipakai tes Node.
 * Penempatan dihasilkan `assets/sets/build_kampung_dressing.mjs` dari segitiga asli `kampung.glb`.
 * Semua grup bernama `KG_Polish_*` sehingga dapat disembunyikan lewat `hideNames` seperti node GLB.
 */

/** Awan kotak (menembus menara latar) dan gunung kerucut (menelan pohon latar) bawaan GLB, diganti awan & bukit lembut. */
export const KAMPUNG_REPLACED_NODES: readonly string[] = [
  'KG_P5_Cloud_Main_',
  'KG_P5_Cloud_Side_',
  'KG_P5_Cloud_Top_',
  'KG_P5_Mountain_',
];

/** Geseran node GLB (m): pohon di badan jalan pindah ke bahu jalan, benda yang melayang 6 cm turun ke rumput. */
export const KAMPUNG_NODE_SHIFTS: Record<string, Vec3> = Object.fromEntries(
  Object.entries(NODE_SHIFTS).map(([k, v]) => [k, [v[0], v[1], v[2]] as Vec3]),
);

export const KAMPUNG_GRASS_Y = -0.06;
/** Tinggi rumput di (x, z): pelat taman Musala Al-Ikhlas lebih tinggi dari halaman biasa. */
export const kampungGrassY = (x: number, z: number) =>
  x > -128 && x < -104 && z > -34 && z < -22 ? 0.05 : KAMPUNG_GRASS_Y;

export type DressingKind = 'fence' | 'pots' | 'jemuran' | 'coop' | 'gentong' | 'bricks' | 'bale' | 'bush' | 'pole';

/** Ukuran tapak `[lebar, tinggi, tebal]` (m) pada rotasi 0; geometri tidak boleh keluar dari kotak ini. */
export const DRESSING_KINDS: Record<DressingKind, Vec3> = {
  fence: [2.4, 0.95, 0.12],
  pots: [0.95, 0.75, 0.36],
  jemuran: [2.4, 1.75, 0.5],
  coop: [1, 0.8, 1],
  gentong: [0.6, 0.8, 0.6],
  bricks: [1, 0.5, 0.55],
  bale: [1.8, 0.5, 0.9],
  bush: [1.1, 0.75, 0.9],
  pole: [0.12, 4.8, 0.12],
};

export type DressingProp = { kind: DressingKind; x: number; z: number; rot: number };
export const KAMPUNG_DRESSING_PROPS: readonly DressingProp[] = PROPS.map(([kind, x, z, rot]) => ({
  kind: kind as DressingKind,
  x,
  z,
  rot,
}));

/** `scale` = [lebar, tinggi] relatif terhadap `OPENING_SIZE`. */
export type WallOpening = { x: number; y: number; z: number; rot: number; door: boolean; scale: readonly [number, number] };
/** Musala: menutup lubang pintu & jendela kosong di fasad GLB, plus jendela samping (`build_kampung_v2.py` bagian Musala). */
const MUSALA_OPENINGS: readonly WallOpening[] = [
  { x: -122, y: 1.45, z: -27.6, rot: 0, door: true, scale: [1.06, 0.98] },
  { x: -124.4, y: 1.95, z: -27.6, rot: 0, door: false, scale: [1.18, 1.17] },
  { x: -119.6, y: 1.95, z: -27.6, rot: 0, door: false, scale: [1.18, 1.17] },
  ...[-29.2, -31.2].flatMap((z): WallOpening[] => [
    { x: -118.4, y: 1.95, z, rot: 1, door: false, scale: [1, 1.17] },
    { x: -125.6, y: 1.95, z, rot: 3, door: false, scale: [1, 1.17] },
  ]),
];
export const KAMPUNG_WALL_OPENINGS: readonly WallOpening[] = [
  ...Array.from({ length: WALL_OPENINGS.length / 5 }, (_, i): WallOpening => {
    const [x, y, z, rot, kind] = WALL_OPENINGS.slice(i * 5, i * 5 + 5);
    return { x, y, z, rot, door: kind === 1, scale: [1, 1] };
  }),
  ...MUSALA_OPENINGS,
];
/** Ukuran kusen jendela / pintu belakang yang menonjol dari dinding. */
export const OPENING_SIZE = { window: [1.06, 1.16, 0.12] as Vec3, door: [0.98, 2.16, 0.12] as Vec3 };

export type Plinth = { min: Vec3; max: Vec3 };
export const KAMPUNG_PLINTHS: readonly Plinth[] = Array.from({ length: PLINTHS.length / 5 }, (_, i) => {
  const [x0, x1, top, z0, z1] = PLINTHS.slice(i * 5, i * 5 + 5);
  return { min: [x0, -0.1, z0], max: [x1, top, z1] };
});

export type BuntingLine = { x: number; zSouth: number; zNorth: number };
export const KAMPUNG_BUNTING: readonly BuntingLine[] = Array.from({ length: BUNTING.length / 3 }, (_, i) => ({
  x: BUNTING[i * 3],
  zSouth: BUNTING[i * 3 + 1],
  zNorth: BUNTING[i * 3 + 2],
}));
export const BUNTING_TOP_Y = 4.6;
/** Titik terendah bendera: truk/angkot dan karakter lewat bebas di bawahnya. */
export const BUNTING_MIN_Y = 3.75;

const pad = (i: number) => String(i).padStart(3, '0');

/** Nama satuan tiap item dressing: dipakai bersama oleh AABB audit dan renderer, jadi `hideNames` berlaku sama di keduanya. */
export const DRESSING_ITEM_NAME = {
  plinth: (i: number) => `KG_Polish_Plinth_${pad(i)}`,
  prop: (i: number) => `KG_Polish_Props_${KAMPUNG_DRESSING_PROPS[i].kind}_${pad(i)}`,
  wall: (i: number) => `KG_Polish_Wall_${pad(i)}`,
  bunting: (i: number) => `KG_Polish_Bunting_${pad(i)}`,
};

const DRESSING_COUNT = {
  plinth: KAMPUNG_PLINTHS.length,
  prop: KAMPUNG_DRESSING_PROPS.length,
  wall: KAMPUNG_WALL_OPENINGS.length,
  bunting: KAMPUNG_BUNTING.length,
};

/** Indeks asli item dressing yang tetap tampil setelah `hideNames` (nama satuan, per jenis, atau satu grup). */
export function visibleDressingIndices(group: keyof typeof DRESSING_ITEM_NAME, hideNames?: readonly string[]): number[] {
  return Array.from({ length: DRESSING_COUNT[group] }, (_, i) => i).filter(
    (i) => !matchesHideName(DRESSING_ITEM_NAME[group](i), hideNames),
  );
}

/** AABB seluruh dressing padat, format sama dengan sidecar `kampung.boxes.json`. */
export const KAMPUNG_DRESSING_BOXES: readonly NamedBox[] = [
  ...KAMPUNG_PLINTHS.map((p, i) => ({ name: DRESSING_ITEM_NAME.plinth(i), min: p.min, max: p.max })),
  ...KAMPUNG_DRESSING_PROPS.map(({ kind, x, z, rot }, i): NamedBox => {
    const [w, h, d] = DRESSING_KINDS[kind];
    const hx = (rot % 2 ? d : w) / 2;
    const hz = (rot % 2 ? w : d) / 2;
    return {
      name: DRESSING_ITEM_NAME.prop(i),
      min: [x - hx, KAMPUNG_GRASS_Y, z - hz],
      max: [x + hx, KAMPUNG_GRASS_Y + h, z + hz],
    };
  }),
  ...KAMPUNG_WALL_OPENINGS.map(({ x, y, z, rot, door, scale }, i): NamedBox => {
    const [w0, h0, d] = door ? OPENING_SIZE.door : OPENING_SIZE.window;
    const [w, h] = [w0 * scale[0], h0 * scale[1]];
    const nx = [0, 1, 0, -1][rot];
    const nz = [1, 0, -1, 0][rot];
    const hx = rot % 2 ? 0 : w / 2;
    const hz = rot % 2 ? w / 2 : 0;
    return {
      name: DRESSING_ITEM_NAME.wall(i),
      min: [x - hx + Math.min(0, nx * d), y - h / 2, z - hz + Math.min(0, nz * d)],
      max: [x + hx + Math.max(0, nx * d), y + h / 2, z + hz + Math.max(0, nz * d)],
    };
  }),
  ...KAMPUNG_BUNTING.map(({ x, zSouth, zNorth }, i): NamedBox => ({
    name: DRESSING_ITEM_NAME.bunting(i),
    min: [x - 0.03, BUNTING_MIN_Y, zNorth],
    max: [x + 0.03, BUNTING_TOP_Y + 0.05, zSouth],
  })),
];

/** Sidecar GLB mentah -> dunia yang benar-benar dirender: buang node pengganti, terapkan geseran, tambah dressing. */
export function withKampungDressing(boxes: readonly NamedBox[]): NamedBox[] {
  const kept = boxes
    .filter((b) => !KAMPUNG_REPLACED_NODES.some((h) => b.name.startsWith(h)))
    .map((b) => {
      const s = KAMPUNG_NODE_SHIFTS[b.name];
      if (!s) return b;
      const move = (v: Vec3): Vec3 => [v[0] + s[0], v[1] + s[1], v[2] + s[2]];
      return { ...b, min: move(b.min), max: move(b.max) };
    });
  return [...kept, ...KAMPUNG_DRESSING_BOXES];
}
