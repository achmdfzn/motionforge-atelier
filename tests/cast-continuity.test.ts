import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CAT_H, CAT_PRESETS, catWalkCycleMeters, drawCat, type CatPose, type CatStance } from '../engine/cast/cat';
import {
  CAST_PRESETS,
  HAND_R,
  actorFaceAnchors,
  actorHandPoint,
  buildFactors,
  computeWalkState,
  drawActor,
  plantedFoot,
  type ActorPose,
  type ActorView,
  type CastPresetId,
} from '../engine/cast/nusantara';
import type { Vec3 } from '../engine/core/easing';

/** Kesinambungan gambar pemeran: tidak ada bagian tubuh yang meloncat dalam satu frame. */

type Pt = [number, number];
type Op = { op: 'fill' | 'stroke'; style: unknown; width: number; pts: Pt[]; arcs: { x: number; y: number; r: number }[] };
type State = { fillStyle: unknown; strokeStyle: unknown; lineWidth: number };

/** Kanvas perekam: tiap fill/stroke dicatat dengan titik jalurnya di ruang kanvas. */
function record(draw: (ctx: CanvasRenderingContext2D) => void): Op[] {
  let m = [1, 0, 0, 1, 0, 0];
  let st: State = { fillStyle: '', strokeStyle: '', lineWidth: 1 };
  const stack: { m: number[]; st: State }[] = [];
  const ops: Op[] = [];
  let pts: Pt[] = [];
  let arcs: Op['arcs'] = [];
  const mul = (b: number[]) => {
    const a = m;
    m = [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  };
  const p = (x: number, y: number) => void pts.push([m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]);
  const push = (op: Op['op'], style: unknown) => void ops.push({ op, style, width: st.lineWidth, pts: pts.slice(), arcs: arcs.slice() });
  const noop = () => undefined;
  const api: Record<string, unknown> = {
    save: () => void stack.push({ m: m.slice(), st: { ...st } }),
    restore: () => {
      const s = stack.pop();
      assert.ok(s, 'restore tanpa save');
      m = s.m;
      st = s.st;
    },
    translate: (x: number, y: number) => mul([1, 0, 0, 1, x, y]),
    rotate: (a: number) => mul([Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]),
    scale: (x: number, y: number) => mul([x, 0, 0, y, 0, 0]),
    beginPath: () => {
      pts = [];
      arcs = [];
    },
    moveTo: p,
    lineTo: p,
    quadraticCurveTo: (a: number, b: number, c: number, d: number) => (p(a, b), p(c, d)),
    bezierCurveTo: (a: number, b: number, c: number, d: number, e: number, f: number) => (p(a, b), p(c, d), p(e, f)),
    arc: (x: number, y: number, r: number) => {
      p(x, y);
      const [cx, cy] = pts[pts.length - 1];
      arcs.push({ x: cx, y: cy, r });
    },
    ellipse: (x: number, y: number) => p(x, y),
    rect: (x: number, y: number, w: number, h: number) => (p(x, y), p(x + w, y + h)),
    roundRect: (x: number, y: number, w: number, h: number) => (p(x, y), p(x + w, y + h)),
    fill: () => push('fill', st.fillStyle),
    stroke: () => push('stroke', st.strokeStyle),
    createLinearGradient: () => ({ addColorStop: noop }),
    createRadialGradient: () => ({ addColorStop: noop }),
    measureText: () => ({ width: 40 }),
  };
  draw(
    new Proxy({} as CanvasRenderingContext2D, {
      get: (_t, k) => (k in api ? api[k as string] : k in st ? st[k as keyof State] : noop),
      set: (_t, k, v) => {
        (st as Record<string | symbol, unknown>)[k] = v;
        return true;
      },
    }),
  );
  assert.equal(stack.length, 0, 'save tanpa restore');
  return ops;
}

const IDS = Object.keys(CAST_PRESETS) as CastPresetId[];
const base: ActorPose = { face: 'neutral', leftArm: 'rest', rightArm: 'rest', lean: 0, fx: 'none' };
const actorOps = (id: CastPresetId, pose: Partial<ActorPose>) => record((c) => drawActor(c, id, { ...base, ...pose }));

/** Titik tengah kedua kaki yang benar-benar digambar (goresan celana), diurut dari kiri. */
function legMids(id: CastPresetId, pose: Partial<ActorPose>): Pt[] {
  const spec = CAST_PRESETS[id];
  const skirted = spec.outfit === 'kotakSarung' || spec.outfit === 'dasterCelemek';
  const width = (skirted ? 12 : 17) * buildFactors(spec).limb + (spec.pantsCut === 'wide' ? 30 : 0);
  const mids: Pt[] = [];
  for (const { op, style, width: w, pts: q } of actorOps(id, pose)) {
    if (op !== 'stroke' || style === spec.ink || Math.abs(w - width) > 1e-6 || q.length < 3 || q.length > 4) continue;
    if (q[0][1] < 560 || q[q.length - 1][1] < 930) continue;
    const at = (i: 0 | 1) =>
      q.length === 4 ? (q[0][i] + 3 * q[1][i] + 3 * q[2][i] + q[3][i]) / 8 : pose.kneel ? q[1][i] : q[0][i] * 0.25 + q[1][i] * 0.5 + q[2][i] * 0.25;
    mids.push([at(0), at(1)]);
  }
  assert.equal(mids.length, 2, `${id}: ${mids.length} kaki terbaca`);
  return mids.sort((a, b) => a[0] - b[0]);
}
const gap = (a: Pt[], b: Pt[]) => Math.max(...a.map((p, i) => Math.hypot(p[0] - b[i][0], p[1] - b[i][1])));

const VIEWS: Partial<ActorPose>[] = [
  ...[-150, -90, -45, 0, 30, 60, 90, 135, 180].map((yawDeg) => ({ yawDeg })),
  ...(['front', 'threeQuarter', 'side', 'backThreeQuarter', 'back'] as ActorView[]).flatMap((view) => [{ view, facing: 0.7 }, { view, facing: -0.7 }]),
];

test('mulai/berhenti jalan: lutut dan tangan tidak meloncat saat stance berganti', () => {
  for (const id of IDS) {
    for (const v of VIEWS) {
      for (const walkPhase of [0.02, 0.3, 0.62]) {
        const walk: Partial<ActorPose> = { ...v, stance: 'walk', strideBlend: 0.001, walkPhase };
        const stand: Partial<ActorPose> = { ...v, stance: 'stand' };
        const label = `${id} ${JSON.stringify(v)} fase ${walkPhase}`;
        const knee = gap(legMids(id, stand), legMids(id, walk));
        assert.ok(knee < 4.5, `${label}: lutut ${knee.toFixed(1)} px`);
        for (const side of [-1, 1] as const) {
          const a = actorHandPoint(id, { ...base, ...stand }, side);
          const b = actorHandPoint(id, { ...base, ...walk }, side);
          assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 1, `${label}: tangan ${Math.hypot(a.x - b.x, a.y - b.y).toFixed(1)} px`);
        }
      }
    }
  }
});

test('mulai jalan: lutut bertambah tekuk bertahap di sepanjang `strideBlend`', () => {
  for (const id of ['arya', 'nay', 'pakBudi'] as const) {
    for (const yawDeg of [0, 45, 90]) {
      for (let b = 0.01; b < 1; b += 0.01) {
        const at = (strideBlend: number) => legMids(id, { yawDeg, stance: 'walk', walkPhase: 0.1, strideBlend });
        const d = gap(at(b), at(b + 0.01));
        assert.ok(d < 3, `${id} yaw ${yawDeg} blend ${b.toFixed(2)}: ${d.toFixed(1)} px`);
      }
    }
  }
});

test('titik tangan tetap tepat di bulatan tangan yang digambar selama transisi jalan', () => {
  for (const id of IDS) {
    const r = HAND_R * (1 + (buildFactors(CAST_PRESETS[id]).limb - 1) * 0.5);
    for (const v of VIEWS) {
      for (const strideBlend of [0.02, 0.2, 0.45, 0.8]) {
        const pose: ActorPose = { ...base, ...v, stance: 'walk', walkPhase: 0.13, strideBlend, lean: 5, rightArm: 'hold', rightHand: { from: 'rest', t: 0.5 } };
        const balls = actorOps(id, pose).flatMap((o) => o.arcs.filter((a) => Math.abs(a.r - r) < 1e-6));
        for (const side of [-1, 1] as const) {
          const h = actorHandPoint(id, pose, side);
          const d = Math.min(...balls.map((b) => Math.hypot(b.x - h.x, b.y - h.y)));
          assert.ok(d < 1e-6, `${id} ${JSON.stringify(v)} blend ${strideBlend}: ${d}`);
        }
      }
    }
  }
});

test('kneel: awal jatuh tidak meloncatkan lutut', () => {
  for (const id of IDS) {
    for (const yawDeg of [-90, -60, 60, 90]) {
      const d = gap(legMids(id, { yawDeg, stance: 'stand' }), legMids(id, { yawDeg, stance: 'stand', kneel: 0.001 }));
      assert.ok(d < 6, `${id} yaw ${yawDeg}: ${d.toFixed(1)} px`);
      for (let k = 0.01; k < 0.4; k += 0.01) {
        const step = gap(legMids(id, { yawDeg, stance: 'stand', kneel: k }), legMids(id, { yawDeg, stance: 'stand', kneel: k + 0.01 }));
        assert.ok(step < 9, `${id} yaw ${yawDeg} kneel ${k.toFixed(2)}: ${step.toFixed(1)} px`);
      }
    }
  }
});

test('kucing pelan lewat computeWalkState: cakar tumpu diam di tanah', () => {
  const h = 0.66;
  const opts = { cycleMeters: catWalkCycleMeters(h) };
  for (const mps of [0.1, 0.15, 0.2, 0.3, 0.6]) {
    const posAt = (f: number): Vec3 => [(mps / 30) * f, 0, 0];
    const paw = (f: number, side: -1 | 1) => plantedFoot(computeWalkState(posAt, f, h, [0, 1, 500], opts).walkPhase, side, 48, 28);
    for (let f = 2; f < 60; f++) {
      for (const side of [-1, 1] as const) {
        const [a, b] = [paw(f - 1, side), paw(f, side)];
        if (a.u >= 0.5 || b.u >= 0.5 || b.u < a.u) continue;
        const slip = Math.abs(mps / 30 + ((b.dx - a.dx) * h) / CAT_H);
        assert.ok(slip < 0.0005, `${mps} m/s f${f}: ${(slip * 1000).toFixed(1)} mm`);
      }
    }
  }
});

/** Siluet ekor (poligon 38 titik); satu-satunya isian sepanjang itu pada kucing. */
function tail(pose: Partial<CatPose>, id: keyof typeof CAT_PRESETS = 'oyen'): Pt[] {
  const ops = record((c) => drawCat(c, CAT_PRESETS[id], { face: 'neutral', tailPhase: 0.8, breathPhase: 0, walkPhase: 0.1, ...pose }));
  const found = ops.filter((o) => o.op === 'fill' && o.style === CAT_PRESETS[id].furBase && o.pts.length > 30);
  assert.equal(found.length, 1);
  return found[0].pts;
}
const STANCES: CatStance[] = ['sit', 'stand', 'walk', 'sleep', 'jump'];

test('ekor kucing berputar 360 tanpa meloncat dan tidak pernah mengempis', () => {
  for (const stance of STANCES) {
    for (const face of ['neutral', 'shock'] as const) {
      let prev = tail({ stance, face, yawDeg: -180 });
      for (let yawDeg = -179.75; yawDeg <= 180; yawDeg += 0.25) {
        const cur = tail({ stance, face, yawDeg });
        // Garis tengah ekor: rata-rata kedua tepinya.
        const mid = (q: Pt[], i: number): Pt => [(q[i][0] + q[q.length - 1 - i][0]) / 2, (q[i][1] + q[q.length - 1 - i][1]) / 2];
        const d = Math.max(...Array.from({ length: 17 }, (_, i) => Math.hypot(mid(cur, i)[0] - mid(prev, i)[0], mid(cur, i)[1] - mid(prev, i)[1])));
        assert.ok(d < 8, `${stance} ${face} yaw ${yawDeg}: ${d.toFixed(1)} px`);
        let len = 0;
        for (let i = 1; i <= 16; i++) len += Math.hypot(mid(cur, i)[0] - mid(cur, i - 1)[0], mid(cur, i)[1] - mid(cur, i - 1)[1]);
        assert.ok(len > (stance === 'sleep' ? 80 : 150), `${stance} yaw ${yawDeg}: panjang ekor ${len.toFixed(0)} px`);
        prev = cur;
      }
    }
  }
});

test('jangkar mulut mengikuti kepala rig 360 (kumis digambar tepat di mulut)', () => {
  const id: CastPresetId = 'pakBudi';
  assert.ok(CAST_PRESETS[id].mustache);
  for (const yawDeg of [-90, -60, -20, 0, 20, 45, 60, 90]) {
    for (const headYawDeg of [undefined, yawDeg * 0.5]) {
      const pose: ActorPose = { ...base, yawDeg, headYawDeg };
      const a = actorFaceAnchors(id, pose);
      const mustache: Op[] = actorOps(id, pose).filter((o) => o.op === 'fill' && o.pts.length === 11 && Math.abs(o.pts[0][1] - (a.mouthY - 30)) < 4);
      assert.equal(mustache.length, 2, `yaw ${yawDeg}: ${mustache.length}`); // tinta + isian
      assert.ok(Math.abs(mustache[1].pts[0][0] - a.mouthX) < 1e-6, `yaw ${yawDeg}: gambar ${mustache[1].pts[0][0].toFixed(1)} jangkar ${a.mouthX.toFixed(1)}`);
    }
  }
  const legacy = actorFaceAnchors(id, { ...base, view: 'threeQuarter', facing: 0.5 });
  assert.ok(Math.abs(legacy.mouthX - (350 + 0.5 * legacy.headW * 0.085)) < 1e-9);
});

test('ayunan hijab & tas tidak berbalik sisi saat badan melewati depan dan belakang kamera', () => {
  for (const id of ['nay', 'rara'] as const) {
    for (const seam of [0, 180]) {
      for (const walkPhase of [0.05, 0.2, 0.4]) {
        const at = (d: number) => actorOps(id, { yawDeg: seam + d, stance: 'walk', walkPhase });
        const [a, b] = [at(-0.01), at(0.01)];
        // Urutan lengan kiri/kanan boleh bertukar di sini, jadi tiap jalur dicocokkan dengan kembarannya yang terdekat.
        for (const o of a) {
          const twins = b.filter((q) => q.op === o.op && q.pts.length === o.pts.length && q.width === o.width);
          if (o.pts.length === 0 || twins.length === 0) continue;
          const d = Math.min(...twins.map((q) => Math.max(...q.pts.map((p, i) => Math.hypot(p[0] - o.pts[i][0], p[1] - o.pts[i][1])))));
          assert.ok(d < 3, `${id} yaw ${seam} fase ${walkPhase}: ${d.toFixed(1)} px`);
        }
      }
    }
  }
});
