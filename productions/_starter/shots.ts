import { REF_PUSH_CREEP, moveSettle, reactionFrame, storyDolly, type CamKey, type Kick, type Shot, type Vec3 } from '../../engine';
import { STARTER_SPOTS } from './set';
import { WORDS } from './words';

export const FPS = 30;

/**
 * Milik agent cinematographer (standar Atelier v4.0 — Cinema Camera v4.5).
 * Semua waktu dalam frame pada 30 fps. Ritme dikalibrasi ke `references/reports/motion.md` (cek: `npm run camstats -- <slug>`):
 * tiap shot = satu gerak bermotivasi 44–70 f lalu push pelan `REF_PUSH_CREEP`; `handheld: 0`, `roll: 0`.
 * Butuh hold deadpan? Beri `settleCreep: 0` pada shot itu saja.
 * Shot `medium-react` memakai sedikit high-angle (pitch > 12°) untuk mendemonstrasikan kompensasi `tiltX` 2,5D.
 */
export const SHOTS: Shot[] = [
  { id: 'wide-two', from: 0, to: 90, light: 'noon', note: 'Pembuka: Move -> Settle dua karakter 2,5D di Warkop 24 Jam' },
  { id: 'medium-react', from: 90, to: 160, light: 'amber', note: 'High-angle reaksi Bang Utoh (kompensasi tiltX + shadow) di golden hour' },
  { id: 'macro-prop', from: 160, to: 220, light: 'amber', note: 'Insert gelas 3D WK_TableCup1 di meja kiri Warkop (storyDolly -> settle)' },
  { id: 'loop-wide', from: 220, to: 270, light: 'noon', note: 'Kembali ke bingkai f0 supaya video loop mulus (total kelipatan 90 f)' },
];

export const CAMS: CamKey[] = [
  // Dolly masuk panjang (motion.md: ease-in-out simetris) sampai two-shot terbaca, lalu push pelan 0,14%/f.
  ...moveSettle(
    0,
    { pos: [1.0, 1.76, 5.95], look: [-0.06, 1.24, -0.35], fov: 42, roll: 0 },
    { pos: [-0.06, 1.52, 4.2], look: [-0.06, 1.24, -0.35], fov: 42, roll: 0 },
    70,
    'dolly',
    REF_PUSH_CREEP,
  ),
  // High-angle halus (pitch > 12°, mengaktifkan kompensasi tiltX berporos telapak y = 0), lalu dorong ke wajah saat reaksi.
  ...storyDolly(
    90,
    { pos: [0.2, 2.62, 3.25], look: [-0.5, 1.26, -0.35], fov: 36, roll: 0 },
    { pos: [-0.2, 2.1, 1.85], look: [-0.55, 1.36, -0.35], fov: 36, roll: 0 },
    44,
    2,
    'dolly',
    REF_PUSH_CREEP,
  ),
  // Insert: dari meja ke gelas 3D, mendarat cukup awal agar gelas terbaca.
  ...storyDolly(
    160,
    { pos: [-0.52, 1.52, 1.98], look: STARTER_SPOTS.tableProp, fov: 30, roll: 0 },
    { pos: [-1.05, 1.1, 0.98], look: STARTER_SPOTS.tableProp, fov: 28, roll: 0 },
    44,
    0,
    'dolly',
    REF_PUSH_CREEP,
  ),
  // Penutup loop: mundur dari two-shot ke bingkai f0 yang persis sama.
  ...moveSettle(
    220,
    { pos: [-0.06, 1.52, 4.2], look: [-0.06, 1.24, -0.35], fov: 42, roll: 0 },
    { pos: [1.0, 1.76, 5.95], look: [-0.06, 1.24, -0.35], fov: 42, roll: 0 },
    44,
    'dolly',
    0,
  ),
];

/** Kata pukulan: indeks 5 ("mengejutkan") di words.json (aman bila words.json dipersingkat / dikosongkan). */
export const PUNCH_WORD = 5;
const PUNCH_IDX = WORDS.length > 0 ? Math.min(PUNCH_WORD, WORDS.length - 1) : -1;
export const SHOCK_FRAME = PUNCH_IDX >= 0 ? reactionFrame(WORDS, PUNCH_IDX, FPS, 2) : 90;
export const KICKS: Kick[] = [{ frame: PUNCH_IDX >= 0 ? reactionFrame(WORDS, PUNCH_IDX, FPS, 0) : 90, strength: 0.01, length: 7, mode: 'snap15hz' }];

/** Blur latar per shot (0 = tajam, 1 = penuh). Wide tajam, medium dan insert memakai thin-lens DOF. */
export const DOF: Record<string, number> = {
  'wide-two': 0,
  'medium-react': 0.65,
  'macro-prop': 0.95,
  'loop-wide': 0,
};

/** Titik fokus dunia (meter) per shot — dipakai `viewAxisFocus(pose.pos, pose.look, DOF_TARGET[shot.id])`. */
export const DOF_TARGET: Record<string, Vec3> = {
  'wide-two': [-0.06, 1.24, -0.35],
  'medium-react': [-0.55, 1.35, -0.35],
  'macro-prop': STARTER_SPOTS.tableProp,
  'loop-wide': [-0.06, 1.24, -0.35],
};
