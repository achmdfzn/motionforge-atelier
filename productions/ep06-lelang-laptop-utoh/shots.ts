import {
  REF_PUSH_CREEP,
  moveSettle,
  punchIn,
  steppedEscalate,
  storyDolly,
  swipeTrack,
  topDownInsert,
  whipPan,
  type CamKey,
  type CamPose,
  type Kick,
  type Shot,
  type Vec3,
} from '../../engine';
import { EP06_LIGHT_ID } from './look';
import { EP06_SPOTS } from './set';
import { EP06_FPS, EP06_FRAMES } from './words';

export const FPS = EP06_FPS;
export const TOTAL_FRAMES = EP06_FRAMES;

const P = (pos: Vec3, look: Vec3, fov: number, roll = 0): CamPose => ({ pos, look, fov, roll });

/** Target pandang CU diturunkan ke y=1.20..1.24 agar wajah duduk di sepertiga atas-tengah (0% tabrakan subtitle 1485-1690px!). */
const U_FACE: Vec3 = [EP06_SPOTS.utohStand[0], 1.46, EP06_SPOTS.utohStand[2]];
const U_CU_LOOK: Vec3 = [EP06_SPOTS.utohStand[0], 1.22, EP06_SPOTS.utohStand[2]];
const SITI_FACE: Vec3 = [EP06_SPOTS.buSitiCounter[0], 1.54, EP06_SPOTS.buSitiCounter[2]];
const SITI_LOOK: Vec3 = [EP06_SPOTS.buSitiCounter[0], 1.38, EP06_SPOTS.buSitiCounter[2]];
const DIMAS_FACE: Vec3 = [EP06_SPOTS.dimasSeat[0], 0.88, EP06_SPOTS.dimasSeat[2]];
const EBOT_BOARD: Vec3 = [0.08, 1.2, -0.2];
const ARYA_INSPECT_FACE: Vec3 = [EP06_SPOTS.aryaInspect[0], 1.46, EP06_SPOTS.aryaInspect[2]];
const ARYA_CU_LOOK: Vec3 = [-1.08, 1.14, 0.96];
const LAPTOP_SCREEN: Vec3 = [EP06_SPOTS.laptopTable[0] - 0.04, EP06_SPOTS.laptopTable[1] + 0.13, EP06_SPOTS.laptopTable[2] - 0.04];
/** Fokus ketat pada Rp 5.000 + 2 Ikan Asin di atas meja kiri (0% tepi 2D Oyen maupun tepi Laptop3D masuk frame!). */
const OFFER_CENTER: Vec3 = [-1.225, EP06_SPOTS.laptopTable[1] + 0.02, 0.49];
const OYEN_FACE: Vec3 = [EP06_SPOTS.oyenTable[0] - 0.04, EP06_SPOTS.oyenTable[1] + 0.16, EP06_SPOTS.oyenTable[2]];
const SURAT_CENTER: Vec3 = [0.4, 0.81, -0.04];

/** B1 Hook (f0) & B8 Loop (f1799): 3-in-1 langsung memperlihatkan Bang Utoh panik + Laptop UTANG 320RB + Oyen utuh 100%! */
export const POSE_HOOK_START = P([-1.12, 1.32, 3.92], [-1.04, 1.06, 0.54], 51, -1.2);
export const POSE_HOOK_HOLD = P([-1.06, 1.32, 3.84], [-1.04, 1.08, 0.54], 51, 0);

/** B2: Bu Siti belakang konter -> punchIn punchline -> punchIn Utoh protes (wajah aman di atas subtitle!) */
export const POSE_SITI_START = P([-0.14, 1.54, 0.42], SITI_LOOK, 44);
export const POSE_SITI_HOLD = P([0.04, 1.52, 0.15], SITI_LOOK, 42);
export const POSE_UTOH_WIDE_REACT = P([-0.52, 1.38, 3.04], U_CU_LOOK, 43);

/** B3: Debut Bang Dimas (swipeTrack + punchIn, esteh & dagu di atas subtitle!) -> Ebot + Papan Lelang utuh */
export const POSE_DIMAS_START = P([0.45, 1.16, 2.75], DIMAS_FACE, 44);
export const POSE_DIMAS_HOLD = P([0.92, 1.12, 2.38], DIMAS_FACE, 42);
export const POSE_EBOT_PAPAN_WIDE = P([1.14, 1.32, 3.55], EBOT_BOARD, 45);
export const POSE_EBOT_PAPAN = P([1.08, 1.3, 3.4], EBOT_BOARD, 45);

/** B4: Mas Arya jalan dari kiri dalam sudut 3/4 (utuh 100% & nol oklusi Oyen sejak f630) -> insert layar mmmmmeeeee -> two-shot Arya + Utoh utuh -> Utoh malu */
export const POSE_ARYA_ENTER = P([-1.28, 1.38, 4.46], [-1.14, 1.14, 1.04], 52);
export const POSE_ARYA_WIDE = P([-1.08, 1.38, 4.36], [-1.08, 1.14, 0.96], 52);
export const POSE_LAPTOP_CODE_BASE = P([-1.36, 1.14, 1.28], LAPTOP_SCREEN, 42);
export const POSE_ARYA_CU_START = P([-1.1, 1.34, 4.48], ARYA_CU_LOOK, 52);
export const POSE_UTOH_MALU_START = P([-0.58, 1.36, 2.72], U_CU_LOOK, 40, -1.5);
export const POSE_UTOH_MALU_END = P([-0.6, 1.34, 2.48], U_CU_LOOK, 39, -1.5);

/** B5: Ebot tease (Ebot & PapanLelang utuh!) -> topDownInsert -> CU Si Oyen (0% kepotong Utoh) -> whipPan Utoh shock */
export const POSE_EBOT_TEASE_START = P([1.14, 1.32, 3.52], [0.08, 1.2, -0.2], 45);
export const POSE_EBOT_TEASE_END = P([1.08, 1.3, 3.38], [0.08, 1.18, -0.2], 45);
export const POSE_OFFER_TOPDOWN = topDownInsert(OFFER_CENTER, 0.75, 36, -4);
export const POSE_OYEN_START = P([-1.26, 1.1, 1.88], OYEN_FACE, 40);
export const POSE_UTOH_REACT_L = P([-0.96, 1.38, 2.92], [-0.74, 1.28, 0.68], 43, 1.6);
export const POSE_UTOH_KAGET = P([-0.58, 1.38, 2.82], [-0.66, 1.27, 0.72], 42, 1.4);

/** B6: Ebot Surat Deadline (Surat di dada y=0.81, mulut Ebot 100% bebas, PapanLelang & Bu Siti + sodet 100% di luar frame!) -> steppedEscalate Utoh buntu */
export const POSE_DEADLINE_START = P([-0.34, 1.24, 2.78], [0.555, 1.0, -0.04], 28.5);
export const POSE_DEADLINE_HOLD = P([-0.32, 1.22, 2.7], [0.532, 1.0, -0.04], 28.5);
export const POSE_UTOH_BUNTU_1 = P([-0.56, 1.38, 2.78], U_CU_LOOK, 40, 0);
export const POSE_UTOH_BUNTU_2 = P([-0.58, 1.38, 2.52], U_CU_LOOK, 38, -1.5);
export const POSE_UTOH_BUNTU_3 = P([-0.6, 1.39, 2.32], U_CU_LOOK, 36, 2.0);

/** B7: Interactive Choice — Utoh & Oyen utuh di atas, 3 Papan A/B/C di safe-zone 4 platform di atas SUB_STACK, ? FX bebas MENU WARKOP */
export const POSE_CHOICE_HOLD = P([-1.05, 1.42, 4.50], [-0.46, 0.88, 0.68], 53);
export const POSE_CHOICE_END = P([-1.05, 1.41, 4.38], [-0.46, 0.88, 0.68], 53);

function withCreep(keys: CamKey[], creepRate: number, handheld = 0): CamKey[] {
  if (keys.length === 0) return keys;
  const out = keys.slice();
  out[out.length - 1] = { ...out[out.length - 1], creepRate, ...(handheld > 0 ? { handheld } : {}) };
  return out;
}

type ShotDef = {
  id: string;
  from: number;
  note: string;
  dof: number;
  dofTarget: Vec3;
  keys: () => CamKey[];
};

const DEFS: readonly ShotDef[] = [
  // B1 · Hook Mid-Action 3-in-1 (f0..104)
  {
    id: 'b1-hook-gebrak',
    from: 0,
    note: 'Hook Frame 0: Bang Utoh panik gebrak Laptop UTANG 320RB + Oyen -> moveSettle 18f',
    dof: 0.38,
    dofTarget: U_FACE,
    keys: () => withCreep(moveSettle(0, POSE_HOOK_START, POSE_HOOK_HOLD, 18), REF_PUSH_CREEP),
  },
  {
    id: 'b1-hook-punch',
    from: 58,
    note: 'Punch-in penekanan lelang mulai 300RB',
    dof: 0.45,
    dofTarget: U_FACE,
    keys: () => withCreep(punchIn(58, POSE_HOOK_HOLD, [-0.88, 1.18, 0.70], 1.22, 14, -1.5), REF_PUSH_CREEP),
  },

  // B2 · Eskalasi #1: Bu Siti (f105..359)
  {
    id: 'b2-siti-bid',
    from: 105,
    note: 'Bu Siti menawar 50RB buat talenan bakwan',
    dof: 0.48,
    dofTarget: SITI_FACE,
    keys: () => withCreep(moveSettle(105, POSE_SITI_START, POSE_SITI_HOLD, 18), REF_PUSH_CREEP),
  },
  {
    id: 'b2-siti-punch',
    from: 188,
    note: 'Punch-in punchline Bu Siti kemarin digeplak gak rusak',
    dof: 0.58,
    dofTarget: SITI_FACE,
    keys: () => withCreep(punchIn(188, POSE_SITI_HOLD, SITI_LOOK, 1.24, 14, 1.6), REF_PUSH_CREEP),
  },
  {
    id: 'b2-utoh-protes',
    from: 255,
    note: 'Punch-in cepat Bang Utoh shock & hatPop (wajah aman di atas subtitle)',
    dof: 0.58,
    dofTarget: U_FACE,
    keys: () => withCreep(punchIn(255, POSE_UTOH_WIDE_REACT, U_CU_LOOK, 1.14, 12, -1.8), REF_PUSH_CREEP),
  },

  // B3 · Eskalasi #2: Debut Bang Dimas & Ebot (f360..629)
  {
    id: 'b3-dimas-bid',
    from: 360,
    note: 'SwipeTrack banking ke debut Bang Dimas kursi merah',
    dof: 0.45,
    dofTarget: DIMAS_FACE,
    keys: () => withCreep(swipeTrack(360, POSE_DIMAS_START, POSE_DIMAS_HOLD, 2.6, 22), REF_PUSH_CREEP),
  },
  {
    id: 'b3-dimas-punch',
    from: 445,
    note: 'Punch-in punchline Dimas bonus file skripsi',
    dof: 0.56,
    dofTarget: DIMAS_FACE,
    keys: () => withCreep(punchIn(445, POSE_DIMAS_HOLD, DIMAS_FACE, 1.12, 14, -1.2), REF_PUSH_CREEP),
  },
  {
    id: 'b3-ebot-papan',
    from: 525,
    note: 'StoryDolly Ebot & Papan Lelang BID #2: 100RB',
    dof: 0.34,
    dofTarget: EBOT_BOARD,
    keys: () => withCreep(storyDolly(525, POSE_EBOT_PAPAN_WIDE, POSE_EBOT_PAPAN, 20), REF_PUSH_CREEP),
  },

  // B4 · Eskalasi #3: Debut Mas Arya (f630..989)
  {
    id: 'b4-arya-walk',
    from: 630,
    note: 'SwipeTrack 52f sinkron langkah planted Mas Arya menuju meja',
    dof: 0.36,
    dofTarget: ARYA_INSPECT_FACE,
    keys: () => withCreep(swipeTrack(630, POSE_ARYA_ENTER, POSE_ARYA_WIDE, -2.4, 52), REF_PUSH_CREEP),
  },
  {
    id: 'b4-laptop-insert',
    from: 715,
    note: 'Insert makro layar Laptop3D menampilkan 1 mmmmmmmeeeee| utuh 100%',
    dof: 0.5,
    dofTarget: LAPTOP_SCREEN,
    keys: () => withCreep(punchIn(715, POSE_LAPTOP_CODE_BASE, LAPTOP_SCREEN, 1.26, 14, -1.5), REF_PUSH_CREEP),
  },
  {
    id: 'b4-arya-hatpop',
    from: 795,
    note: 'Punch-in two-shot Mas Arya botak + peci hatPop & Bang Utoh utuh (bebas subtitle)',
    dof: 0.6,
    dofTarget: ARYA_INSPECT_FACE,
    keys: () => withCreep(punchIn(795, POSE_ARYA_CU_START, ARYA_CU_LOOK, 1.04, 11, 1.5), REF_PUSH_CREEP),
  },
  {
    id: 'b4-utoh-malu',
    from: 915,
    note: 'MoveSettle miring -1.5° Bang Utoh malu (wajah aman di atas subtitle)',
    dof: 0.58,
    dofTarget: U_FACE,
    keys: () => withCreep(moveSettle(915, POSE_UTOH_MALU_START, POSE_UTOH_MALU_END, 16), REF_PUSH_CREEP),
  },

  // B5 · Twist Final: Si Oyen (f990..1289)
  {
    id: 'b5-ebot-tease',
    from: 990,
    note: 'StoryDolly Ebot utuh di frame menunjuk penawar terakhir',
    dof: 0.4,
    dofTarget: EP06_SPOTS.ebotStand,
    keys: () => storyDolly(990, POSE_EBOT_TEASE_START, POSE_EBOT_TEASE_END, 24),
  },
  {
    id: 'b5-oyen-topdown',
    from: 1035,
    note: 'TopDownInsert 90° ketat pada Rp 5.000 + 2 Ikan Asin (0% 2D Oyen)',
    dof: 0.45,
    dofTarget: OFFER_CENTER,
    keys: () => [{ frame: 1035, pose: POSE_OFFER_TOPDOWN, cut: true, creepRate: REF_PUSH_CREEP }],
  },
  {
    id: 'b5-oyen-meong',
    from: 1085,
    note: 'Punch-in low cat-level CU Si Oyen smug slow-blink + Meong',
    dof: 0.66,
    dofTarget: OYEN_FACE,
    keys: () => withCreep(punchIn(1085, POSE_OYEN_START, OYEN_FACE, 1.2, 14), REF_PUSH_CREEP),
  },
  {
    id: 'b5-utoh-kaget5rb',
    from: 1155,
    note: 'WhipPan 10f Bang Utoh shock ditawar 5RB (wajah aman di atas subtitle)',
    dof: 0.6,
    dofTarget: U_FACE,
    keys: () => withCreep(whipPan(1155, POSE_UTOH_REACT_L, POSE_UTOH_KAGET, 10), REF_PUSH_CREEP),
  },

  // B6 · Tekanan Deadline (f1290..1499)
  {
    id: 'b6-ebot-deadline',
    from: 1290,
    note: 'StoryDolly + punchIn Ebot utuh bebas Papan Lelang + Surat Deadline di dada',
    dof: 0.44,
    dofTarget: SURAT_CENTER,
    keys: () => [
      ...storyDolly(1290, POSE_DEADLINE_START, POSE_DEADLINE_HOLD, 22),
      ...withCreep(punchIn(1360, POSE_DEADLINE_HOLD, [0.508, 1.0, -0.04], 1.04, 14, -1.0), REF_PUSH_CREEP),
    ],
  },
  {
    id: 'b6-utoh-buntu',
    from: 1425,
    note: 'SteppedEscalate 3 tahap ala (1).mp4: Bang Utoh buntu (wajah aman di atas subtitle)',
    dof: 0.68,
    dofTarget: U_FACE,
    keys: () => steppedEscalate(1425, [POSE_UTOH_BUNTU_1, POSE_UTOH_BUNTU_2, POSE_UTOH_BUNTU_3], 18, 9),
  },

  // B7 · Interactive Choice (f1500..1754)
  {
    id: 'b7-pilihan-abc',
    from: 1500,
    note: 'Interactive Choice: 3 papan A/B/C reveal sinkron + active pulse + micro-breathe',
    dof: 0.22,
    dofTarget: [-0.84, 0.73, 1.44],
    keys: () => [
      ...storyDolly(1500, POSE_UTOH_BUNTU_3, POSE_CHOICE_HOLD, 20),
      ...withCreep(moveSettle(1522, POSE_CHOICE_HOLD, POSE_CHOICE_END, 230, 'linear'), 0, 0.3),
    ],
  },

  // B8 · CTA & Seamless Loop (f1755..1799)
  {
    id: 'b8-loop-cta',
    from: 1755,
    note: 'StoryDolly mulus kembali ke POSE_HOOK_START 3-in-1 (f1799 === f0 seamless loop)',
    dof: 0.38,
    dofTarget: U_FACE,
    keys: () => storyDolly(1755, POSE_CHOICE_END, POSE_HOOK_START, 26),
  },
];

export const SHOTS: Shot[] = DEFS.map((d, i) => ({
  id: d.id,
  from: d.from,
  to: i + 1 < DEFS.length ? DEFS[i + 1].from : TOTAL_FRAMES,
  light: EP06_LIGHT_ID,
  note: d.note,
  transition: 'cut',
}));

export const DOF: Record<string, number> = Object.fromEntries(DEFS.map((d) => [d.id, d.dof]));
export const DOF_TARGET: Record<string, Vec3> = Object.fromEntries(DEFS.map((d) => [d.id, d.dofTarget]));

export const CAMS: CamKey[] = DEFS.flatMap((d) => d.keys());

export const KICKS: Kick[] = [
  { frame: 2, strength: 0.042, length: 7, mode: 'snap15hz', fovPunch: -3.0 },
  { frame: 196, strength: 0.022, length: 6, mode: 'snap15hz', fovPunch: -1.4 },
  { frame: 258, strength: 0.034, length: 7, mode: 'snap15hz', fovPunch: -2.2 },
  { frame: 804, strength: 0.042, length: 8, mode: 'snap15hz', fovPunch: -3.2 },
  { frame: 1160, strength: 0.038, length: 7, mode: 'snap15hz', fovPunch: -2.8 },
  { frame: 1428, strength: 0.024, length: 6, mode: 'snap15hz', fovPunch: -1.8 },
  { frame: 1560, strength: 0.014, length: 4, mode: 'snap15hz', fovPunch: -0.8 },
  { frame: 1622, strength: 0.014, length: 4, mode: 'snap15hz', fovPunch: -0.8 },
  { frame: 1680, strength: 0.014, length: 4, mode: 'snap15hz', fovPunch: -0.8 },
];
