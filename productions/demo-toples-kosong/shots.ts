import { REF_PUSH_CREEP, steppedEscalate, type CamKey, type CamPose, type Kick, type Shot, type Vec3 } from '../../engine';
import { DEMO_TOPLES_KOSONG_SPOTS as SPOTS } from './set';

export const FPS = 30;

/**
 * Terjemahan `direction/DEMO-DIRECTION.md` §11 v2: ritme kamera disetel ke referensi terukur (`motion.md`,
 * `showrunner-reference-analysis.md`): hold dengan push halus `REF_PUSH_CREEP`, gerak ±26f, insert hampir top-down,
 * dan reaksi lewat push-in bertahap + shake `snap15hz`.
 */
export const LID_GRAB = 38;
export const LID_LIFTED = 50;
export const SKEPTICAL = 60;
/** Mendarat di insert top-down. */
export const LAND_FRAME = 76;
/** Hard cut kembali ke Bang Utoh. */
export const BACK_TO_UTOH = 112;
/** Frame benturan reaksi (kick + SFX); wajah kaget mendarat 2f lebih awal. */
export const REACTION = 146;
export const TOTAL = 180;

export const SHOTS: Shot[] = [
  { id: 'sh004-jar', from: 0, to: BACK_TO_UTOH, light: 'noon', note: 'Wide push → move-and-settle ke insert top-down toples kosong' },
  { id: 'sh005-react', from: BACK_TO_UTOH, to: TOTAL, light: 'noon', note: 'Push-in bertahap ke wajah → kaget + snap15hz' },
];

const JAR_MOUTH: Vec3 = [SPOTS.jar[0], SPOTS.jar[1] + 0.13, SPOTS.jar[2]];
const FACE: Vec3 = [-0.62, 1.55, -0.8];

/** Wide pembuka: menu, konter, Bang Utoh dan toples terbaca sebagai satu tempat. */
const WIDE: CamPose = { pos: [0.25, 1.55, 3.1], look: [-0.45, 1.2, -1.0], fov: 38, roll: 0 };
/** Insert hampir top-down (~77°) dari sisi kanan, jalurnya tidak melintasi kepala Bang Utoh. */
/** Look sedikit ke belakang toples + fov 30 agar tepi konter (z = -1,09) dan lantai keluar dari bawah frame. */
const INSERT: CamPose = { pos: [-0.36, 2.0, -1.12], look: [JAR_MOUTH[0], JAR_MOUTH[1], -1.34], fov: 30, roll: 0 };

const REACT_STEPS: CamPose[] = [
  { pos: [-0.38, 1.55, 1.45], look: [-0.6, 1.4, -0.8], fov: 40, roll: 0 },
  { pos: [-0.44, 1.58, 0.8], look: [-0.61, 1.5, -0.8], fov: 40, roll: 0 },
  { pos: [-0.48, 1.52, 0.55], look: [-0.62, 1.4, -0.8], fov: 40, roll: 0 },
];

/** v3: pembuka sedikit lebih lebar & ke kanan, lalu truck-in lambat ke WIDE (gerak hidup, bukan hold). */
const OPEN: CamPose = { pos: [0.6, 1.62, 3.55], look: [-0.38, 1.22, -1.0], fov: 38, roll: 0 };
/** v3: cut-on-action saat tutup terangkat ke high-angle 3/4 dekat toples; glide pendek ke insert. */
const HIGH_34: CamPose = { pos: [-0.12, 1.82, -0.62], look: JAR_MOUTH, fov: 36, roll: 0 };
/** Hard cut ke high-angle toples, tepat saat tutup lepas (cut on action). */
export const CUT_TO_JAR = LID_LIFTED;

const escalate = steppedEscalate(BACK_TO_UTOH, REACT_STEPS, 1, 16);

export const CAMS: CamKey[] = [
  // Truck-in lambat 46f (≈ referensi: kamera jarang benar-benar diam), lalu push halus sampai cut.
  { frame: 0, pose: OPEN, cut: true, creepRate: 0 },
  { frame: 46, pose: WIDE, glide: 46, creepRate: REF_PUSH_CREEP },
  // Reframe besar = hard cut (motion.md: "big reframes are cuts"), lalu satu glide 30f simetris ke insert top-down.
  { frame: CUT_TO_JAR, pose: HIGH_34, cut: true, creepRate: 0 },
  { frame: LAND_FRAME + 4, pose: INSERT, glide: LAND_FRAME + 4 - CUT_TO_JAR, path: 'dolly', creepRate: REF_PUSH_CREEP },
  // Push-in bertahap (glide 13f per langkah) lalu kamera berhenti tepat di benturan, push halus lagi 8f kemudian.
  // Kurva `dolly` (ease-in-out simetris) menggantikan `punch` bawaan agar attack/release ≈ referensi (~10f).
  ...escalate.map((k, i) => ({
    ...k,
    path: k.path ? ('dolly' as const) : undefined,
    creepRate: i === escalate.length - 1 ? 0 : REF_PUSH_CREEP,
  })),
  { frame: REACTION + 8, pose: REACT_STEPS[REACT_STEPS.length - 1], creepRate: REF_PUSH_CREEP },
];

export const KICKS: Kick[] = [{ frame: REACTION, strength: 0.008, length: 7, mode: 'snap15hz' }];

export const DOF: Record<string, number> = {
  'sh004-jar': 0.5,
  'sh005-react': 0.55,
};

export const DOF_TARGET: Record<string, Vec3> = {
  'sh004-jar': JAR_MOUTH,
  'sh005-react': FACE,
};
