import { cameraBasis, sampleCamera, type CamKey, type CamPose } from './camera';
import type { Vec3 } from './easing';

/**
 * Camera rhythm analyzer (Atelier v4.0). Measures a production's `CAMS` with the same definitions as the reference
 * measurement in `references/reports/motion.md` §1–2.1, so "is it like the reference yet?" can be answered in numbers.
 *
 * Method (mirrors motion.md "Ours"): every frame, a 5×5 point grid on the subject plane (through `pose.look`) is
 * projected into the next frame. A translation + zoom fit gives the screen speed in **px/f at the reference size
 * 720×1280**: speed = hypot(translation, (zoom − 1) × 734 px). Classes: hold < 0.3, drift 0.3–2, move ≥ 2 px/f.
 * Hard cuts (`cut: true`) are masked, except shot boundaries that keep the same framing (motion.md: no on-screen cut, so
 * the hold or move simply continues). Impact shake (`KICKS`) is not included: base camera only.
 */

export const REF_FRAME = { width: 720, height: 1280, cornerRadius: 734 } as const;
export const SPEED_CLASSES = { hold: 0.3, move: 2, burst: 6 } as const;

export type CameraFrameSample = {
  frame: number;
  /** null = masked (hard cut into frame + 1, or degenerate projection). */
  speed: number | null;
  translation: number | null;
  /** Zoom change in % per frame (positive = push in). */
  zoomPct: number | null;
};

export type CameraStats = {
  fps: number;
  totalFrames: number;
  analysedFrames: number;
  maskedFrames: number;
  holdPct: number;
  driftPct: number;
  movePct: number;
  medianSpeed: number;
  p90Speed: number;
  moves: number;
  movesPer10s: number;
  /** Median length (frames) of continuous move runs (≥ 2 px/f). */
  medianMoveFrames: number;
  /** Median peak speed of move runs (px/f). */
  medianMovePeak: number;
  bursts: number;
  medianAttack: number | null;
  medianRelease: number | null;
  /** Share of quiet frames (translation < 2 px/f) with |zoom| ≥ 0.05 %/f. */
  quietZoomActivePct: number;
  /** Of the active quiet frames, the share that push in. */
  quietPushInPct: number;
  /** Median |zoom| %/f over the active quiet frames. */
  quietZoomRate: number;
  /** Longest run of frames below 0.3 px/f (dead-still camera). */
  longestHoldFrames: number;
  samples: CameraFrameSample[];
};

type Basis = { pos: Vec3; fwd: Vec3; right: Vec3; up: Vec3; f: number };

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);

/** Basis kanonik `cameraBasis` (sama dengan `<CameraRig />`) + focal length pada ukuran referensi. */
function basisOf(p: CamPose): Basis {
  const { forward, right, up } = cameraBasis(p);
  const f = REF_FRAME.height / 2 / Math.tan((p.fov * Math.PI) / 360);
  return { pos: p.pos, fwd: forward, right, up, f };
}

const GRID = [-0.8, -0.4, 0, 0.4, 0.8];

/** Screen motion between two poses (reference px). Returns null when the grid falls behind the next camera. */
export function frameMotion(a: CamPose, b: CamPose): { speed: number; translation: number; zoomPct: number } | null {
  const A = basisOf(a);
  const B = basisOf(b);
  const d = Math.max(0.05, len(sub(a.look, a.pos)));
  const p1: [number, number][] = [];
  const p2: [number, number][] = [];
  for (const gx of GRID) {
    for (const gy of GRID) {
      const sx = (gx * REF_FRAME.width) / 2;
      const sy = (gy * REF_FRAME.height) / 2;
      const w = add(add(add(A.pos, mul(A.fwd, d)), mul(A.right, (sx / A.f) * d)), mul(A.up, (sy / A.f) * d));
      const v = sub(w, B.pos);
      const z = dot(v, B.fwd);
      if (z <= 0.02) return null;
      p1.push([sx, sy]);
      p2.push([(B.f * dot(v, B.right)) / z, (B.f * dot(v, B.up)) / z]);
    }
  }
  const n = p1.length;
  const c1 = p1.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]);
  const c2 = p2.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]);
  const spread = (ps: [number, number][], c: number[]) => ps.reduce((s, p) => s + Math.hypot(p[0] - c[0], p[1] - c[1]), 0) / n;
  const zoom = spread(p2, c2) / Math.max(1e-9, spread(p1, c1));
  const translation = Math.hypot(c2[0] - c1[0], c2[1] - c1[1]);
  return {
    translation,
    zoomPct: (zoom - 1) * 100,
    speed: Math.hypot(translation, (zoom - 1) * REF_FRAME.cornerRadius),
  };
}

function median(xs: number[]): number {
  if (xs.length === 0) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

function quantile(xs: number[], q: number): number {
  if (xs.length === 0) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const i = Math.min(s.length - 1, Math.max(0, Math.round(q * (s.length - 1))));
  return s[i];
}

/** True when a `cut: true` key keeps the previous framing, so nothing changes on screen. */
function isInvisibleCut(a: CamPose, b: CamPose): boolean {
  const near = 0.02 * Math.max(0.05, len(sub(a.look, a.pos)));
  if (len(sub(b.pos, a.pos)) > near || Math.abs(b.roll - a.roll) > 0.5) return false;
  const m = frameMotion(a, b);
  return m !== null && m.speed < SPEED_CLASSES.move;
}

export function analyzeCamera(keys: CamKey[], totalFrames: number, fps = 30): CameraStats {
  const cutFrames = new Set(keys.filter((k) => k.cut && k.frame > 0).map((k) => k.frame));
  const samples: CameraFrameSample[] = [];
  for (let f = 0; f < totalFrames - 1; f++) {
    const pose = sampleCamera(keys, f);
    const nextPose = sampleCamera(keys, f + 1);
    if (cutFrames.has(f + 1) && !isInvisibleCut(pose, nextPose)) {
      samples.push({ frame: f, speed: null, translation: null, zoomPct: null });
      continue;
    }
    const m = frameMotion(pose, nextPose);
    samples.push(m ? { frame: f, ...m } : { frame: f, speed: null, translation: null, zoomPct: null });
  }

  const valid = samples.filter((s) => s.speed !== null) as Required<{ [K in keyof CameraFrameSample]: NonNullable<CameraFrameSample[K]> }>[];
  const speeds = valid.map((s) => s.speed);
  const n = Math.max(1, valid.length);
  const pct = (k: number) => Math.round((k / n) * 1000) / 10;

  // Move runs (masked frames break a run).
  type Run = { start: number; speeds: number[] };
  const runs: Run[] = [];
  let cur: Run | null = null;
  let holdRun = 0;
  let longestHold = 0;
  for (const s of samples) {
    const sp = s.speed;
    if (sp !== null && sp >= SPEED_CLASSES.move) {
      if (!cur) {
        cur = { start: s.frame, speeds: [] };
        runs.push(cur);
      }
      cur.speeds.push(sp);
    } else {
      cur = null;
    }
    if (sp !== null && sp < SPEED_CLASSES.hold) {
      holdRun += 1;
      longestHold = Math.max(longestHold, holdRun);
    } else {
      holdRun = 0;
    }
  }

  // Bursts: peaks ≥ 6 px/f; attack/release measured to 10 % of the peak along the unmasked speed curve.
  const attacks: number[] = [];
  const releases: number[] = [];
  const bySpeed = samples.map((s) => s.speed);
  let bursts = 0;
  for (let i = 0; i < bySpeed.length; i++) {
    const v = bySpeed[i];
    if (v === null || v < SPEED_CLASSES.burst) continue;
    const prev = bySpeed[i - 1] ?? null;
    const next = bySpeed[i + 1] ?? null;
    if ((prev !== null && prev > v) || (next !== null && next >= v)) continue; // not a local peak
    bursts += 1;
    const floor = v * 0.1;
    let a = i;
    while (a > 0 && bySpeed[a - 1] !== null && (bySpeed[a - 1] as number) > floor) a -= 1;
    let r = i;
    while (r < bySpeed.length - 1 && bySpeed[r + 1] !== null && (bySpeed[r + 1] as number) > floor) r += 1;
    attacks.push(i - a);
    releases.push(r - i);
  }

  const quiet = valid.filter((s) => s.translation < SPEED_CLASSES.move);
  const active = quiet.filter((s) => Math.abs(s.zoomPct) >= 0.05);
  const seconds = totalFrames / fps;

  return {
    fps,
    totalFrames,
    analysedFrames: valid.length,
    maskedFrames: samples.length - valid.length,
    holdPct: pct(speeds.filter((v) => v < SPEED_CLASSES.hold).length),
    driftPct: pct(speeds.filter((v) => v >= SPEED_CLASSES.hold && v < SPEED_CLASSES.move).length),
    movePct: pct(speeds.filter((v) => v >= SPEED_CLASSES.move).length),
    medianSpeed: median(speeds),
    p90Speed: quantile(speeds, 0.9),
    moves: runs.length,
    movesPer10s: seconds > 0 ? (runs.length / seconds) * 10 : 0,
    medianMoveFrames: median(runs.map((r) => r.speeds.length)),
    medianMovePeak: median(runs.map((r) => Math.max(...r.speeds))),
    bursts,
    medianAttack: attacks.length ? median(attacks) : null,
    medianRelease: releases.length ? median(releases) : null,
    quietZoomActivePct: quiet.length ? Math.round((active.length / quiet.length) * 1000) / 10 : 0,
    quietPushInPct: active.length ? Math.round((active.filter((s) => s.zoomPct > 0).length / active.length) * 1000) / 10 : 0,
    quietZoomRate: median(active.map((s) => Math.abs(s.zoomPct))),
    longestHoldFrames: longestHold,
    samples,
  };
}

/**
 * Reference values from `references/reports/motion.md` §2.1 (20 shorts, 32,337 frames).
 * `band` is the range used for the verdict: the per-video range where motion.md gives one, otherwise p25–p75.
 * `null` band = no published range: reported for information only.
 */
export const REF_CAMERA_STATS: Record<string, { label: string; median: number; band: [number, number] | null; unit: string }> = {
  holdPct: { label: 'Hold (< 0.3 px/f)', median: 10, band: [1, 27], unit: '%' },
  driftPct: { label: 'Drift (0.3–2 px/f)', median: 24, band: [4, 38], unit: '%' },
  movePct: { label: 'Move (≥ 2 px/f)', median: 65, band: [34, 94], unit: '%' },
  medianSpeed: { label: 'Median speed', median: 3.6, band: [1.3, 12.9], unit: 'px/f' },
  p90Speed: { label: 'p90 speed', median: 16.9, band: [9.7, 29.4], unit: 'px/f' },
  movesPer10s: { label: 'Moves per 10 s', median: 6.0, band: [2.9, 8], unit: '' },
  medianMovePeak: { label: 'Move peak speed', median: 13.7, band: [5.9, 24.6], unit: 'px/f' },
  medianAttack: { label: 'Burst attack (10 % → peak)', median: 10, band: [6, 18], unit: 'f' },
  medianRelease: { label: 'Burst release (peak → 10 %)', median: 10, band: [6, 19], unit: 'f' },
  quietZoomActivePct: { label: 'Quiet frames with zoom ≥ 0.05 %/f', median: 70, band: null, unit: '%' },
  quietPushInPct: { label: '…of which push in', median: 83, band: null, unit: '%' },
  quietZoomRate: { label: 'Quiet zoom rate', median: 0.14, band: null, unit: '%/f' },
};

export type CameraStatRow = {
  key: string;
  label: string;
  ours: number | null;
  refMedian: number;
  band: [number, number] | null;
  unit: string;
  verdict: 'in' | 'low' | 'high' | 'info';
};

export function compareCameraToReference(stats: CameraStats): CameraStatRow[] {
  return Object.entries(REF_CAMERA_STATS).map(([key, ref]) => {
    const ours = (stats as unknown as Record<string, number | null>)[key] ?? null;
    let verdict: CameraStatRow['verdict'] = 'info';
    if (ref.band && ours !== null) verdict = ours < ref.band[0] ? 'low' : ours > ref.band[1] ? 'high' : 'in';
    return { key, label: ref.label, ours, refMedian: ref.median, band: ref.band, unit: ref.unit, verdict };
  });
}
