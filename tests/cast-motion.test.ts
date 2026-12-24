import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTOR_H,
  CAST_PRESETS,
  actorHandPoint,
  actorStride360Px,
  armTrackAt,
  beatPulse,
  computeWalkState,
  drawActor,
  isSkirtedActor,
  plantedFoot,
  waveHand,
  yawTrackAt,
  HAND_R,
  type ActorPose,
  type ArmKey,
  type ArmPose,
  type CastPresetId,
  type Vec3,
} from '../engine';
import { castMotionActor } from '../productions/charlab/CastMotionProduction';
import { nayPosAt, nayPoseAt, NAY_FRAMES } from '../productions/charlab/NayProduction';

/** Geser telapak tumpu di dunia (meter/frame) sepanjang arah jalan, persis rumus gambar kaki rig 360. */
function worstSlip(id: CastPresetId, posAt: (f: number) => Vec3, frames: number, cam: Vec3 | ((f: number) => Vec3), h: number) {
  let worst = 0;
  const foot = (f: number, side: -1 | 1) => {
    const w = computeWalkState(posAt, f, h, cam, { actor: id });
    const amp = actorStride360Px(w.yawRad, 1, isSkirtedActor(id)) * w.strideBlend;
    return { u: plantedFoot(w.walkPhase, side, amp, 0).u, dx: (plantedFoot(w.walkPhase, side, amp, 0).dx * h) / ACTOR_H, moving: w.moving, blend: w.strideBlend };
  };
  for (let f = 2; f < frames; f++) {
    for (const side of [-1, 1] as const) {
      const a = foot(f - 1, side);
      const b = foot(f, side);
      if (!a.moving || !b.moving || a.blend < 1 || b.blend < 1 || a.u >= 0.5 || b.u >= 0.5 || b.u < a.u) continue;
      const p = posAt(f - 1);
      const q = posAt(f);
      const body = Math.hypot(q[0] - p[0], q[2] - p[2]);
      worst = Math.max(worst, Math.abs(body + b.dx - a.dx));
    }
  }
  return worst;
}

test('jalan: telapak tumpu seluruh pemeran diam di tanah pada semua arah, termasuk sarung/daster dan kamera bergerak', () => {
  for (const id of Object.keys(CAST_PRESETS) as CastPresetId[]) {
    for (let deg = 0; deg < 360; deg += 15) {
      const r = (deg * Math.PI) / 180;
      const posAt = (f: number): Vec3 => [Math.sin(r) * 0.03 * f, 0, Math.cos(r) * 0.03 * f];
      const slip = worstSlip(id, posAt, 40, [0, 1.5, 500], 1.9);
      assert.ok(slip < 0.002, `${id} arah ${deg}: telapak meluncur ${(slip * 1000).toFixed(1)} mm/frame`);
    }
    const moving = worstSlip(id, (f) => [0.03 * f, 0, 0], 40, (f) => [f * 0.06, 1.5, 6 - f * 0.04], 1.9);
    assert.ok(moving < 0.003, `${id} kamera bergerak: ${(moving * 1000).toFixed(1)} mm/frame`);
  }
});

test('jalan: fase tidak melompat saat kamera bergerak', () => {
  const cam = (f: number): Vec3 => [Math.sin(f * 0.03) * 5, 1.5, Math.cos(f * 0.03) * 5];
  let prev = computeWalkState((f) => [0.03 * f, 0, 0], 1, 1.9, cam).walkPhase;
  for (let f = 2; f < 90; f++) {
    const cur = computeWalkState((k) => [0.03 * k, 0, 0], f, 1.9, cam).walkPhase;
    const step = (cur - prev + 1) % 1;
    assert.ok(step > 0 && step < 0.08, `f${f} lompat fase ${step.toFixed(3)}`);
    prev = cur;
  }
});

test('armTrackAt: tangan tidak pernah meloncat, kunci rapat pun aman, dan diam total setelah mendarat', () => {
  const keys: ArmKey[] = [
    { frame: 0, arm: 'rest' },
    { frame: 10, arm: 'present' },
    { frame: 40, arm: 'wave' },
    { frame: 45, arm: 'hip' },
    { frame: 70, arm: 'point' },
  ];
  const at = (f: number) => {
    const t = armTrackAt(keys, f);
    return actorHandPoint('nay', { face: 'happy', yawDeg: 0, rightArm: t.arm, rightHand: t.hand }, 1);
  };
  let worst = 0;
  for (let f = 1; f < 40; f++) worst = Math.max(worst, Math.hypot(at(f).x - at(f - 1).x, at(f).y - at(f - 1).y));
  assert.ok(worst < 50, `lompatan ${worst.toFixed(1)} px`);
  for (let f = 41; f < 100; f++) {
    const d = Math.hypot(at(f).x - at(f - 1).x, at(f).y - at(f - 1).y);
    assert.ok(d < 130, `f${f} lompat ${d.toFixed(1)} px`);
  }
  assert.deepEqual(at(30), at(38));
  assert.deepEqual(at(95), at(99));
});

test('yawTrackAt memutar penuh tanpa pop dan kepala mendahului badan; ketukan & lambaian nol di luar rentangnya', () => {
  const keys = [{ frame: 0, yaw: 0 }, { frame: 10, yaw: 360, dur: 46 }];
  let prev = 0;
  for (let f = 1; f < 70; f++) {
    const { yawDeg, headYawDeg } = yawTrackAt(keys, f);
    const step = ((yawDeg - prev + 540) % 360) - 180;
    assert.ok(step > -0.01 && step < 16, `f${f} langkah ${step}`);
    if (f === 30) assert.ok(((headYawDeg - yawDeg + 540) % 360) - 180 > 5);
    prev = yawDeg;
  }
  assert.ok(Math.abs(prev) < 1e-6);
  assert.deepEqual(waveHand(10, 10, 40), {});
  assert.equal(beatPulse(9, [1]), 0);
  assert.ok(beatPulse(4, [1]) > 0.9);
});

test('klip Nay & castmotion: kelipatan 90 frame, loop kosong di tepi, tanpa NaN', () => {
  assert.equal(NAY_FRAMES % 90, 0);
  assert.ok(nayPosAt(0)[0] < -1.6 && nayPosAt(NAY_FRAMES - 1)[0] > 1.6);
  for (let f = 0; f < NAY_FRAMES; f++) {
    const p = nayPoseAt(f);
    assert.ok([p.walkPhase, p.strideBlend, p.yawDeg, p.headYawDeg].every((v) => Number.isFinite(v)), `f${f}`);
  }
  for (let f = 0; f < 270; f += 3) {
    const { pose } = castMotionActor({ id: 'pakBudi', h: 1.95, left: 'hip', right: 'present', face: 'happy' }, 2, 'back', f);
    assert.ok(Number.isFinite(pose.walkPhase) && Number.isFinite(pose.yawDeg));
  }
});

type Op = { op: 'fill' | 'stroke'; style: string; width: number; alpha: number; pts: { x: number; y: number }[]; arcs: { x: number; y: number; r: number }[]; clipped: boolean };

/** Kanvas perekam: tiap fill/stroke dicatat dengan titik jejaknya (ruang kanvas), untuk memeriksa gambar tanpa piksel. */
function recordActor(id: CastPresetId, pose: Partial<ActorPose>, headgear?: 'none'): Op[] {
  type M = [number, number, number, number, number, number];
  let m: M = [1, 0, 0, 1, 0, 0];
  const ops: Op[] = [];
  const st = { fillStyle: '#000' as unknown, strokeStyle: '#000' as unknown, lineWidth: 1, globalAlpha: 1, lineCap: '', lineJoin: '', font: '', textAlign: '', textBaseline: '' };
  const stack: { m: M; st: typeof st; clipped: boolean }[] = [];
  let pts: Op['pts'] = [];
  let arcs: Op['arcs'] = [];
  let clipped = false;
  const at = (x: number, y: number) => ({ x: m[0] * x + m[2] * y + m[4], y: m[1] * x + m[3] * y + m[5] });
  const mul = (n: M) => {
    const [a, b, c, d, e, f] = m;
    m = [a * n[0] + c * n[1], b * n[0] + d * n[1], a * n[2] + c * n[3], b * n[2] + d * n[3], a * n[4] + c * n[5] + e, b * n[4] + d * n[5] + f];
  };
  const add = (x: number, y: number) => pts.push(at(x, y));
  const log = (op: Op['op']) => ops.push({ op, style: String(op === 'fill' ? st.fillStyle : st.strokeStyle), width: st.lineWidth, alpha: st.globalAlpha, pts: [...pts], arcs: [...arcs], clipped });
  const api: Record<string, unknown> = {
    save: () => stack.push({ m: [...m] as M, st: { ...st }, clipped }),
    restore: () => {
      const p = stack.pop();
      if (p) {
        m = p.m;
        Object.assign(st, p.st);
        clipped = p.clipped;
      }
    },
    translate: (x: number, y: number) => mul([1, 0, 0, 1, x, y]),
    rotate: (r: number) => mul([Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0]),
    scale: (x: number, y: number) => mul([x, 0, 0, y, 0, 0]),
    beginPath: () => {
      pts = [];
      arcs = [];
    },
    moveTo: add,
    lineTo: add,
    quadraticCurveTo: (_a: number, _b: number, x: number, y: number) => add(x, y),
    bezierCurveTo: (_a: number, _b: number, _c: number, _d: number, x: number, y: number) => add(x, y),
    arc: (x: number, y: number, r: number) => arcs.push({ ...at(x, y), r }),
    ellipse: (x: number, y: number) => add(x, y),
    roundRect: (x: number, y: number, w: number, h: number) => (add(x, y), add(x + w, y + h)),
    rect: (x: number, y: number, w: number, h: number) => (add(x, y), add(x + w, y + h)),
    fill: () => log('fill'),
    stroke: () => log('stroke'),
    clip: () => (clipped = true),
    createLinearGradient: () => ({ addColorStop: () => {} }),
    createRadialGradient: () => ({ addColorStop: () => {} }),
  };
  const ctx = new Proxy(api, {
    get: (t, k: string) => (k in st ? st[k as keyof typeof st] : (t[k] ?? (() => {}))),
    set: (t, k: string, v) => ((k in st ? ((st as Record<string, unknown>)[k] = v) : (t[k] = v)), true),
  });
  drawActor(ctx as unknown as CanvasRenderingContext2D, id, { face: 'neutral', lean: 0, ...pose }, headgear ? { headgear } : undefined);
  return ops;
}

const ALL_CAST = Object.keys(CAST_PRESETS) as CastPresetId[];
const ALL_ARMS: ArmPose[] = ['rest', 'hip', 'point', 'raise', 'hold', 'wave', 'cross', 'pray', 'present'];

test('tangan: tepat satu bulatan polos per tangan di semua pose lengan (nol jari), termasuk saat digambar ulang di depan kepala', () => {
  for (const id of ALL_CAST) {
    const skin = CAST_PRESETS[id].skin;
    const k = 1 + ({ slim: -0.1, regular: 0, big: 0.12 }[CAST_PRESETS[id].build ?? 'regular'] ?? 0);
    for (const arm of ALL_ARMS) {
      for (const yawDeg of [0, 40, 90, -90, 150]) {
        const pose = { yawDeg, leftArm: arm, rightArm: arm } as const;
        const ops = recordActor(id, pose);
        const hands = [-1, 1].map((s) => actorHandPoint(id, { face: 'neutral', lean: 0, ...pose }, s as -1 | 1));
        const nearHand = (a: { x: number; y: number }) => hands.some((h) => Math.hypot(a.x - h.x, a.y - h.y) < 45);
        // Bulatan kulit di sekitar tangan: pusat yang berbeda = jumlah tangan, bukan jari tambahan.
        const balls = ops.filter((o) => o.op === 'fill' && o.style === skin && o.arcs.length > 0).flatMap((o) => o.arcs).filter(nearHand);
        const centres = new Set(balls.map((a) => `${a.x.toFixed(1)},${a.y.toFixed(1)}`));
        const want = new Set(hands.map((h) => `${h.x.toFixed(1)},${h.y.toFixed(1)}`));
        assert.deepEqual([...centres].sort(), [...want].sort(), `${id} ${arm} yaw ${yawDeg}: bulatan tangan`);
        for (const b of balls) assert.ok(Math.abs(b.r - HAND_R * k) < HAND_R * 0.2, `${id} ${arm}: jari-jari ${b.r}`);
      }
    }
  }
});

test('tangan front: lengan digambar SETELAH badan dan kepala, jadi tangan tidak mengambang di depan wajah', () => {
  for (const id of ALL_CAST) {
    for (const yawDeg of [0, 50, -90]) {
      const hand = { front: true, reach: { x: 380, y: 330, t: 1 } } as const;
      const ops = recordActor(id, { yawDeg, rightArm: 'hold', rightHand: hand });
      const last = (pred: (o: Op) => boolean) => ops.reduce((r, o, i) => (pred(o) ? i : r), -1);
      const ball = last((o) => o.op === 'fill' && o.arcs.some((a) => Math.hypot(a.x - 380, a.y - 330) < 1));
      // Goresan lengan = goresan tebal yang berakhir tepat di tangan.
      const arm = last((o) => o.op === 'stroke' && o.width >= 12 && o.pts.length > 0 && Math.hypot(o.pts[o.pts.length - 1].x - 380, o.pts[o.pts.length - 1].y - 330) < 1);
      const face = last((o) => o.clipped && o.pts.some((p) => p.y > 250 && p.y < 400));
      assert.ok(ball > arm && arm > face && face > 0, `${id} yaw ${yawDeg}: wajah ${face}, lengan ${arm}, tangan ${ball}`);
    }
  }
});

/** Rambut kulit kepala (di bawah pelipis) pada ketinggian `y`: rentang x dan jumlah lebar semua potongannya. */
function hairSpanAt(ops: Op[], hair: string, y: number): [lo: number, hi: number, width: number] | null {
  let lo = Infinity;
  let hi = -Infinity;
  let width = 0;
  for (const o of ops) {
    if (o.op !== 'fill' || o.style.toLowerCase() !== hair.toLowerCase() || !o.clipped || o.pts.length < 40) continue;
    const xs = o.pts.filter((p) => Math.abs(p.y - y) < 1.6).map((p) => p.x);
    if (xs.length < 2 || Math.max(...xs) - Math.min(...xs) < 5) continue;
    width += Math.max(...xs) - Math.min(...xs);
    lo = Math.min(lo, ...xs);
    hi = Math.max(hi, ...xs);
  }
  return lo < hi ? [lo, hi, width] : null;
}

const SHORT_HAIR: CastPresetId[] = ['bangUtoh', 'ebot', 'tio', 'saka', 'pakBudi', 'dimas', 'raka'];

test('rambut profil: jambang pendek, telinga tampak di sisi kepala, rahang bebas rambut', () => {
  for (const id of SHORT_HAIR) {
    const spec = CAST_PRESETS[id];
    const H = spec.headShape === 'squircle' ? 240 : spec.hairStyle === 'fadeCrop' ? 244 : 236;
    const cy = 192 + H / 2;
    for (const yawDeg of [75, 90, 105]) {
      for (const dir of [1, -1]) {
        const ops = recordActor(id, { yawDeg: dir * yawDeg }, 'none');
        // Depan telinga pada garis bawah telinga & rahang: rambut hanya di belakang tengah kepala.
        for (const y of [cy + 44, cy + 60]) {
          const span = hairSpanAt(ops, spec.hairColor, y);
          const front = span ? (dir > 0 ? span[1] : -span[0] + 700) : 0;
          assert.ok(front < 350 + 40 * Math.max(0, (yawDeg - 90) / 15) + 12, `${id} yaw ${dir * yawDeg} y+${y - cy}: rambut sampai x=${front.toFixed(0)}`);
        }
        // Telinga digambar utuh SETELAH rambut, di sepertiga tengah kepala.
        const hairIdx = ops.reduce((r, o, i) => (o.op === 'fill' && o.clipped && o.pts.length > 40 && o.style.toLowerCase() === spec.hairColor.toLowerCase() ? i : r), -1);
        const ear = ops.findIndex((o, i) => i > hairIdx && o.op === 'fill' && o.alpha > 0.99 && o.pts.length === 1 && Math.abs(o.pts[0].y - (cy + 13)) < 1 && Math.abs(o.pts[0].x - 350) < 60);
        assert.ok(hairIdx > 0 && ear > hairIdx, `${id} yaw ${dir * yawDeg}: telinga tertutup rambut`);
      }
    }
    // Dari depan pipi dan rahang tetap bersih, dari belakang tengkuk tertutup penuh.
    assert.equal(hairSpanAt(recordActor(id, { yawDeg: 0 }, 'none'), spec.hairColor, cy + 60), null, `${id}: rambut di rahang depan`);
    const back = hairSpanAt(recordActor(id, { yawDeg: 180 }, 'none'), spec.hairColor, cy + 30);
    assert.ok(back && back[1] - back[0] > 150, `${id}: tengkuk`);
  }
});

test('putar 360: lebar rambut, telinga, dan ujung sepatu bergeser halus tiap 1 derajat (nol pop)', () => {
  for (const id of [...SHORT_HAIR, 'buSiti', 'pakUjang', 'nay'] as CastPresetId[]) {
    const spec = CAST_PRESETS[id];
    const H = spec.headShape === 'squircle' ? 240 : spec.hairStyle === 'fadeCrop' ? 244 : 236;
    const cy = 192 + H / 2;
    let prev: { hair: number; ears: { x: number; a: number }[]; shoes: number[] } | null = null;
    for (let yaw = -180; yaw <= 180; yaw++) {
      const ops = recordActor(id, { yawDeg: yaw }, 'none');
      const hair = hairSpanAt(ops, spec.hairColor, cy + 24)?.[2] ?? 0;
      const ears = ops
        .filter((o) => o.op === 'fill' && o.pts.length === 1 && Math.abs(o.pts[0].y - (cy + 13)) < 0.5 && o.style !== spec.ink)
        .map((o) => ({ x: o.pts[0].x, a: o.alpha }));
      const shoes = ops.filter((o) => o.op === 'fill' && o.pts.length > 0 && o.style !== spec.ink && o.pts.every((p) => p.y > 1000)).flatMap((o) => o.pts.map((p) => p.x)).sort((a, b) => a - b);
      if (prev) {
        assert.ok(Math.abs(hair - prev.hair) < 16, `${id} yaw ${yaw}: lebar rambut ${prev.hair.toFixed(0)} -> ${hair.toFixed(0)}`);
        for (const e of ears.filter((q) => q.a > 0.35)) {
          assert.ok(prev.ears.some((q) => Math.abs(q.x - e.x) < 6), `${id} yaw ${yaw}: telinga muncul tiba-tiba di x=${e.x.toFixed(0)}`);
        }
        if (shoes.length === prev.shoes.length) {
          const worst = Math.max(...shoes.map((x, i) => Math.abs(x - prev!.shoes[i])));
          assert.ok(worst < 7, `${id} yaw ${yaw}: sepatu melompat ${worst.toFixed(1)} px`);
        }
      }
      prev = { hair, ears, shoes };
    }
  }
});

test('duduk, jongkok, dan bersila: sarung/daster mengikuti lutut dan tidak keluar kanvas', () => {
  for (const id of ['pakBudi', 'buSiti', 'mbakYuni'] as CastPresetId[]) {
    for (const stance of ['sit', 'squat', 'sitCross'] as const) {
      for (let yawDeg = -180; yawDeg <= 180; yawDeg += 15) {
        const ys = recordActor(id, { stance, yawDeg }).filter((o) => !o.clipped).flatMap((o) => o.pts.map((p) => p.y));
        assert.ok(Math.max(...ys) < ACTOR_H - 30, `${id} ${stance} yaw ${yawDeg}: y=${Math.max(...ys).toFixed(0)}`);
      }
    }
  }
});

test('lengan & tangan selalu buram: tidak ada anggota badan tembus pandang saat menyeberangi badan', () => {
  for (const id of ALL_CAST) {
    const skin = CAST_PRESETS[id].skin;
    for (const arm of ['rest', 'wave'] as ArmPose[]) {
      for (let yawDeg = -180; yawDeg <= 180; yawDeg += 2) {
        const pose = { yawDeg, leftArm: arm, rightArm: arm } as const;
        const ops = recordActor(id, pose);
        for (const side of [-1, 1] as const) {
          const h = actorHandPoint(id, { face: 'neutral', lean: 0, ...pose }, side);
          const faded = ops.filter((o) => o.op === 'fill' && o.style === skin && o.alpha < 0.99 && o.arcs.some((a) => Math.hypot(a.x - h.x, a.y - h.y) < 1));
          assert.equal(faded.length, 0, `${id} ${arm} yaw ${yawDeg} sisi ${side}: tangan tembus pandang`);
        }
      }
    }
  }
});
