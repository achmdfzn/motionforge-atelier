import type { ArmPose, HandRig } from './nusantara';

/**
 * Pustaka akting 2,5D untuk semua karakter: perpindahan pose lengan, toleh badan-kepala, lambaian, anggukan, dan
 * ketukan tangan saat bicara. Semua murni fungsi dari `frame`, dan diam total di antara gerak (motion.md: nol idle loop).
 */

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (t: number) => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};

export type ArmKey = { frame: number; arm: ArmPose; /** Lama perpindahan ke pose ini (default 9 frame). */ dur?: number };

/**
 * Pose lengan pada `frame`: tangan pindah melengkung (bukan garis lurus), lalu mendarat dengan sedikit lewat 7 frame.
 * Durasi otomatis dipendekkan bila kunci berikutnya datang lebih cepat, sehingga tidak pernah meloncat.
 */
export function armTrackAt(keys: readonly ArmKey[], frame: number): { arm: ArmPose; hand?: HandRig } {
  let i = -1;
  for (let k = 0; k < keys.length && keys[k].frame <= frame; k++) i = k;
  if (i <= 0) return { arm: keys[Math.max(0, i)]?.arm ?? 'rest' };
  const { arm, frame: start, dur = 9 } = keys[i];
  const from = keys[i - 1].arm;
  if (from === arm) return { arm };
  const gap = i + 1 < keys.length ? keys[i + 1].frame - start : Infinity;
  const d = Math.max(1, Math.min(dur, gap));
  const p = (frame - start) / d;
  if (p < 1) return { arm, hand: { from, t: ease(p), dy: -14 * Math.sin(Math.PI * ease(p)) } };
  const settle = Math.min(7, gap - d);
  const q = settle > 0 ? (frame - start - d) / settle : 1;
  return q < 1 ? { arm, hand: { dy: -7 * Math.sin(Math.PI * q) * (1 - q) } } : { arm };
}

export type YawKey = { frame: number; /** Derajat, boleh melewati 180 untuk putaran penuh. */ yaw: number; dur?: number };

const wrap180 = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180;

/** Toleh badan dengan kepala mendahului `headLead` frame (default 2). Hasil siap dipakai sebagai `yawDeg`/`headYawDeg`. */
export function yawTrackAt(keys: readonly YawKey[], frame: number, headLead = 2): { yawDeg: number; headYawDeg: number } {
  const at = (f: number) => {
    let yaw = keys[0]?.yaw ?? 0;
    for (const k of keys.slice(1)) {
      if (f <= k.frame) break;
      yaw += (k.yaw - yaw) * ease((f - k.frame) / (k.dur ?? 6));
    }
    return yaw;
  };
  return { yawDeg: wrap180(at(frame)), headYawDeg: wrap180(at(frame + headLead)) };
}

/** Lambaian tangan kiri-kanan (siklus 10 frame) dengan masuk/keluar 5 frame. */
export function waveHand(frame: number, from: number, to: number, amp = 20): HandRig {
  if (frame <= from || frame >= to) return {};
  const env = Math.min(1, (frame - from) / 5, (to - frame) / 5);
  return { dx: Math.sin(((frame - from) / 10) * Math.PI * 2) * amp * env };
}

/** Denyut 8 frame (naik cepat 3, turun 5) pada setiap ketukan; 0 di luar ketukan. */
export function beatPulse(frame: number, beats: readonly number[]): number {
  let v = 0;
  for (const b of beats) {
    const k = frame - b;
    if (k > 0 && k < 8) v += k < 3 ? ease(k / 3) : 1 - ease((k - 3) / 5);
  }
  return Math.min(1, v);
}

/** Gabungkan geseran tangan (mis. `armTrackAt().hand` + `waveHand()` + ketukan bicara). */
export function mergeHand(...rigs: (HandRig | undefined)[]): HandRig | undefined {
  const used = rigs.filter((r): r is HandRig => r !== undefined && Object.keys(r).length > 0);
  if (used.length === 0) return undefined;
  const out: HandRig = Object.assign({}, ...used);
  out.dx = used.reduce((s, r) => s + (r.dx ?? 0), 0);
  out.dy = used.reduce((s, r) => s + (r.dy ?? 0), 0);
  return out;
}
