import {
  topDownInsert,
  type CamKey,
  type CamPose,
  type Kick,
  type Shot,
  type Vec3,
} from '../../engine';
import { DOF, DOF_TARGET } from './look';
import { DESK_PROPS } from './set';
import { FPS, SHOT_FRAMES, TOTAL_FRAMES } from './words';

export { DOF, DOF_TARGET, FPS, TOTAL_FRAMES };

/**
 * Milik agent cinematographer (Milestone M1 R1 — Steady Camera, Atelier v4.0).
 * Jadwal 15 shot (`SH001`–`SH015`) terkunci persis pada `TOTAL_FRAMES = 2700` (90.0 s @ 30 fps, `2700 % 90 === 0`).
 * - `handheld: 0` dan `creepRate: 0` di seluruh keyframe `CAMS` (termasuk `SH010`).
 * - Nol zoom-in, nol zoom-out, nol FOV punch, nol dolly/punch (`fov` konstan di dalam tiap shot, `|zoomPct| <= 0.02 %/f`).
 * - `SH002` memakai lateral track ortogonal murni terhadap `camFwd`; `SH004` `f601..f702` memakai yaw pan di tempat (`pos` tetap).
 * - `SH013` memakai `topDownInsert` (+0.002 m Z gimbal-safe) khusus 4 prop 3D murni di `KP2_LectDesk`.
 * - `SH015` menahan `SH001_START_POSE` secara mantap sehingga `sampleCamera(CAMS, 2699) === sampleCamera(CAMS, 0)` untuk loop mulus.
 */
export const SUB_STACK = 'label-above' as const;

export const CUP_TIP_FRAME = 1914;
export const NOTE_SLAP_FRAME = 2259;

export const SHOTS: Shot[] = [
  {
    id: 'SH001',
    from: SHOT_FRAMES.SH001.from,
    to: SHOT_FRAMES.SH001.to,
    light: 'noon',
    transition: 'cut',
    note: 'Hook konsekuensi: locked steady tableau meja + gelas kopi tumpah & Mpus Abu',
  },
  {
    id: 'SH002',
    from: SHOT_FRAMES.SH002.from,
    to: SHOT_FRAMES.SH002.to,
    light: 'noon',
    transition: 'cut',
    note: 'Flashback masuk lab: lateral track ortogonal mengikuti langkah Bang Utoh di Front Corridor',
  },
  {
    id: 'SH003',
    from: SHOT_FRAMES.SH003.from,
    to: SHOT_FRAMES.SH003.to,
    light: 'noon',
    transition: 'cut',
    note: 'Peringatan Mbak Rara OTS kiri-belakang menunjuk Mas Arya & BoxSign3D (locked steady)',
  },
  {
    id: 'SH004',
    from: SHOT_FRAMES.SH004.from,
    to: SHOT_FRAMES.SH004.to,
    light: 'noon',
    transition: 'cut',
    note: 'Turnaround 360° Bang Utoh di tempat lalu yaw pan di tempat mengikuti langkah ke KP2_LectDesk',
  },
  {
    id: 'SH005',
    from: SHOT_FRAMES.SH005.from,
    to: SHOT_FRAMES.SH005.to,
    light: 'noon',
    transition: 'cut',
    note: 'KardusMie3D mendarat di meja dosen + pertanyaan curiga Mas Arya (locked steady)',
  },
  {
    id: 'SH006',
    from: SHOT_FRAMES.SH006.from,
    to: SHOT_FRAMES.SH006.to,
    light: 'noon',
    transition: 'cut',
    note: 'Ngeles kabel praktikum & seruput rahasia DrinkCup3D (locked steady)',
  },
  {
    id: 'SH007',
    from: SHOT_FRAMES.SH007.from,
    to: SHOT_FRAMES.SH007.to,
    light: 'noon',
    transition: 'cut',
    note: 'Blind-spot concealment: gelas disembunyikan di balik Mpus Abu & kardus (locked steady)',
  },
  {
    id: 'SH008',
    from: SHOT_FRAMES.SH008.from,
    to: SHOT_FRAMES.SH008.to,
    light: 'noon',
    transition: 'cut',
    note: 'Tabletop CU setinggi meja: Mpus Abu mengunci sedotan merah (locked steady)',
  },
  {
    id: 'SH009',
    from: SHOT_FRAMES.SH009.from,
    to: SHOT_FRAMES.SH009.to,
    light: 'noon',
    transition: 'cut',
    note: 'Bisik-bisik panik mengusir Mpus Abu + tatapan curiga Mas Arya (locked steady)',
  },
  {
    id: 'SH010',
    from: SHOT_FRAMES.SH010.from,
    to: SHOT_FRAMES.SH010.to,
    light: 'noon',
    transition: 'cut',
    note: 'Hold steady countdown hingga cakar Mpus Abu wind-up (creepRate: 0, roll: 0)',
  },
  {
    id: 'SH011',
    from: SHOT_FRAMES.SH011.from,
    to: SHOT_FRAMES.SH011.to,
    light: 'noon',
    transition: 'cut',
    note: 'Locked steady + 15Hz strikeEnvelope cakar Mpus Abu menyenggol kopi',
  },
  {
    id: 'SH012',
    from: SHOT_FRAMES.SH012.from,
    to: SHOT_FRAMES.SH012.to,
    light: 'noon',
    transition: 'cut',
    note: 'Konfrontasi nota denda Rp250.000 & alasan Bang Utoh dipatahkan Mas Arya (locked steady)',
  },
  {
    id: 'SH013',
    from: SHOT_FRAMES.SH013.from,
    to: SHOT_FRAMES.SH013.to,
    light: 'noon',
    transition: 'cut',
    note: 'topDownInsert khusus 4 prop 3D murni: tepukan nota denda 250RB + snap15hz (locked steady)',
  },
  {
    id: 'SH014',
    from: SHOT_FRAMES.SH014.from,
    to: SHOT_FRAMES.SH014.to,
    light: 'noon',
    transition: 'cut',
    note: 'OTS lorong tengah: kalkulator CalculatorPhone3D Mbak Rara (262RB) & tarik kardus (locked steady)',
  },
  {
    id: 'SH015',
    from: SHOT_FRAMES.SH015.from,
    to: SHOT_FRAMES.SH015.to,
    light: 'noon',
    transition: 'cut',
    note: 'Hold steady pada SH001_START_POSE (f2699 === f0) untuk loop mulus',
  },
];

export const TRANSITIONS = SHOTS.map((s) => ({
  id: s.id,
  at: s.from,
  type: s.transition ?? ('cut' as const),
  frames: s.transitionFrames ?? 0,
}));

/** Pose pembuka SH001 (f0) sekaligus pose steady SH015 (f2509..f2699) untuk loop tanpa sambungan. */
export const SH001_START_POSE: CamPose = {
  pos: [-0.05, 1.56, 2.2],
  look: [2.15, 1.18, -2.1],
  fov: 56,
  roll: 0,
};

/** Kamera eksplisit Thumbnail 9:16 & 4:5 (`THUMBNAIL-DIRECTION.md`, `SPEC.md` §6.4). */
export const THUMB_CAM: CamPose = {
  pos: [-1.15, 1.52, 2.05],
  look: [2.15, 1.24, -2.05],
  fov: 62,
  roll: 0,
};

// --- Pose steady per shot (setiap pose lolos checkSafeFraming 0.88, checkSightline & checkBillboardSweep) ---
const SH002_START: CamPose = { pos: [0.1, 1.42, 2.2], look: [0.1, 1.15, -0.35], fov: 60, roll: 0 };
const SH002_LAND: CamPose = { pos: [0.95, 1.42, 2.2], look: [0.95, 1.15, -0.35], fov: 60, roll: 0 };

const SH003_START: CamPose = { pos: [-2.85, 1.5, 2.2], look: [-0.08, 1.22, -1.1], fov: 64, roll: 0 };

const SH004_START: CamPose = { pos: [0.25, 1.38, 1.45], look: [1.55, 1.22, -1.05], fov: 50, roll: 0 };
const SH004_LAND: CamPose = { pos: [0.25, 1.38, 1.45], look: [2.75, 1.2, -1.7], fov: 50, roll: 0 };

const SH005_START: CamPose = { pos: [-0.95, 1.54, 2.2], look: [1.56, 1.18, -2.05], fov: 66, roll: 0 };
const SH006_START: CamPose = { pos: [-0.25, 1.54, 2.25], look: [1.85, 1.2, -2.05], fov: 64, roll: 0 };
const SH007_START: CamPose = { pos: [0.2, 1.56, 2.2], look: [2.25, 1.18, -2.12], fov: 58, roll: 0 };

// SH008 menjaga x <= 1.22 agar yaw cat >= 22° terhadap KP2_GLB_Paper (> 0.04 m clearance)
const SH008_START: CamPose = { pos: [0.85, 1.36, 0.55], look: [2.62, 0.92, -2.42], fov: 52, roll: 0 };
const SH009_START: CamPose = { pos: [0.15, 1.54, 2.15], look: [2.05, 1.24, -1.95], fov: 56, roll: 0 };
const SH010_START: CamPose = { pos: [0.42, 1.44, 1.65], look: [2.42, 1.15, -2.05], fov: 58, roll: 0 };
const SH011_START: CamPose = { pos: [0.15, 1.54, 2.15], look: [2.15, 1.18, -2.1], fov: 56, roll: 0 };
const SH012_START: CamPose = { pos: [0.1, 1.54, 2.2], look: [2.05, 1.25, -1.98], fov: 56, roll: 0 };

const SH013_CENTER: Vec3 = [2.75, DESK_PROPS.diegeticNote.position[1] + 0.016, -2.35];
const SH013_START: CamPose = topDownInsert(SH013_CENTER, 1.86, 80, 0);

// SH014 di lorong tengah (|x| < 1.15) cukup mundur / FOV 83 agar rara & bangUtoh masuk < 0.85
const SH014_START: CamPose = { pos: [-0.46, 1.54, 4.18], look: [0.76, 1.22, -1.25], fov: 83, roll: 0 };

function withSteadyFlags(keys: CamKey[]): CamKey[] {
  return keys.map((k) => ({ ...k, creepRate: 0, handheld: 0 }));
}

export const CAMS: CamKey[] = withSteadyFlags([
  // SH001 (0..102): Hold steady pada SH001_START_POSE
  { frame: 0, pose: SH001_START_POSE, cut: true, creepRate: 0, handheld: 0 },

  // SH002 (102..288): Lateral track ortogonal (+X, tegak lurus camFwd) mengikuti Bang Utoh [0.1,0,-0.35] -> [0.95,0,-0.75]
  { frame: 102, pose: SH002_START, cut: true, creepRate: 0, handheld: 0 },
  { frame: 272, pose: SH002_LAND, glide: 170, path: 'linear', creepRate: 0, handheld: 0 },

  // SH003 (288..477): Hold steady OTS kiri-belakang
  { frame: 288, pose: SH003_START, cut: true, creepRate: 0, handheld: 0 },

  // SH004 (477..703): Hold steady saat Bang Utoh berputar 360° (f477..f600), lalu pure in-place yaw pan (pos tetap) saat jalan (f601..f702)
  { frame: 477, pose: SH004_START, cut: true, creepRate: 0, handheld: 0 },
  { frame: 601, pose: SH004_START, glide: 124, path: 'linear', creepRate: 0, handheld: 0 },
  { frame: 702, pose: SH004_LAND, glide: 101, path: 'linear', creepRate: 0, handheld: 0 },

  // SH005 (703..826): Hold steady KardusMie3D mendarat & pertanyaan Mas Arya
  { frame: 703, pose: SH005_START, cut: true, creepRate: 0, handheld: 0 },

  // SH006 (826..1012): Hold steady bluff kabel praktikum & seruput rahasia
  { frame: 826, pose: SH006_START, cut: true, creepRate: 0, handheld: 0 },

  // SH007 (1012..1267): Hold steady blind-spot concealment & teguran aturan lab
  { frame: 1012, pose: SH007_START, cut: true, creepRate: 0, handheld: 0 },

  // SH008 (1267..1447): Hold steady tabletop CU Mpus Abu mengunci sedotan merah
  { frame: 1267, pose: SH008_START, cut: true, creepRate: 0, handheld: 0 },

  // SH009 (1447..1652): Hold steady bisik-bisik panik & tatapan curiga Mas Arya
  { frame: 1447, pose: SH009_START, cut: true, creepRate: 0, handheld: 0 },

  // SH010 (1652..1908): Hold steady countdown hingga wind-up cakar (tanpa rollPush / REF_PUSH_CREEP)
  { frame: 1652, pose: SH010_START, cut: true, creepRate: 0, handheld: 0 },

  // SH011 (1908..2046): Hold steady saat benturan cakar f1914 + reaksi A4
  { frame: 1908, pose: SH011_START, cut: true, creepRate: 0, handheld: 0 },

  // SH012 (2046..2259): Hold steady konfrontasi nota denda Rp250.000
  { frame: 2046, pose: SH012_START, cut: true, creepRate: 0, handheld: 0 },

  // SH013 (2259..2319): Hold steady topDownInsert khusus 4 prop 3D murni di KP2_LectDesk
  { frame: 2259, pose: SH013_START, cut: true, creepRate: 0, handheld: 0 },

  // SH014 (2319..2509): Hold steady OTS lorong tengah CalculatorPhone3D Mbak Rara
  { frame: 2319, pose: SH014_START, cut: true, creepRate: 0, handheld: 0 },

  // SH015 (2509..2700): Hold steady pada SH001_START_POSE sehingga f2699 === f0 untuk loop mulus
  { frame: 2509, pose: SH001_START_POSE, cut: true, creepRate: 0, handheld: 0 },
]);

/** Entakan kamera lokal 15 Hz di benturan cakar Mpus Abu (f1914) dan tepukan nota denda (f2259), tanpa fovPunch. */
export const KICKS: Kick[] = [
  { frame: 1914, strength: 0.045, length: 7, mode: 'snap15hz' },
  { frame: 2259, strength: 0.04, length: 7, mode: 'snap15hz' },
];
