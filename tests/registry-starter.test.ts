import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ASPECT_9_16,
  cameraBasis,
  checkBillboardSweep,
  checkCounterVisibility,
  checkSafeFraming,
  drawFaceFeatures,
  sampleCamera,
  screenSpeedPx,
  type CamPose,
} from '../engine';
import { analyzeCamera, compareCameraToReference } from '../engine/core/camstats';
import { GRADE_PRESETS } from '../engine/post/PostStack';
import { PRODUCTIONS } from '../productions/registry';
import { ACTORS, poseFor } from '../productions/_starter/cast';
import { buildStarterSubtitles } from '../productions/_starter/Production';
import { STARTER_OBSTACLES, STARTER_SPOTS } from '../productions/_starter/set';
import { CAMS, FPS, SHOTS } from '../productions/_starter/shots';
import { WORDS } from '../productions/_starter/words';

test('productions/registry.ts: semua ID komposisi unik, metadata valid, dan marker @forge utuh', () => {
  const ids = new Set<string>();
  for (const entry of PRODUCTIONS) {
    assert.ok(entry.meta.id.length > 0, 'id komposisi wajib terisi');
    assert.ok(!ids.has(entry.meta.id), `duplikat ID komposisi: ${entry.meta.id}`);
    ids.add(entry.meta.id);
    assert.ok(entry.meta.width > 0 && entry.meta.height > 0, `dimensi tidak valid pada ${entry.meta.id}`);
    assert.ok(entry.meta.fps > 0 && entry.meta.durationInFrames > 0, `fps/durasi tidak valid pada ${entry.meta.id}`);
  }
  const src = readFileSync(join(process.cwd(), 'productions/registry.ts'), 'utf8');
  assert.ok(src.includes('// @forge:imports'), 'marker // @forge:imports hilang di registry.ts');
  assert.ok(src.includes('// @forge:register'), 'marker // @forge:register hilang di registry.ts');
});

test('_starter lulus Fase 3.5 Spatial Audit: checkSafeFraming, checkBillboardSweep, checkCounterVisibility, & subtitle non-tumpang-tindih', () => {
  // 1. wide-two (f0, f24, f70 settle, f89): kedua karakter utuh di dalam 9:16 dan tidak menyapu furnitur
  for (const f of [0, 24, 70, 89]) {
    const cam = sampleCamera(CAMS, f);
    const framing = checkSafeFraming(
      cam,
      ACTORS.map((a) => ({
        name: a.id,
        center: [a.base[0], a.base[1] + (a.height ?? 1.9) * 0.72, a.base[2]],
        halfW: 0.25,
        halfH: 0.28,
        avoidSubtitle: true,
      })),
      ASPECT_9_16,
    );
    assert.equal(framing.ok, true, `wide-two f${f} gagal safe framing: ${framing.violations.map((v) => v.message).join('; ')}`);

    for (const a of ACTORS) {
      const sweep = checkBillboardSweep(a.base, 0.7, a.height ?? 1.9, cam.pos, STARTER_OBSTACLES, 0.04);
      assert.equal(sweep.ok, true, `wide-two f${f} ${a.id} sweep clipping: ${sweep.collisions.map((c) => c.message).join('; ')}`);
    }
  }

  // 2. medium-react (f90, f136 settle, f159): Bang Utoh terbingkai utuh & bebas zona subtitle
  for (const f of [90, 136, 159]) {
    const cam = sampleCamera(CAMS, f);
    const utoh = ACTORS[0];
    const framing = checkSafeFraming(
      cam,
      [{ name: 'utoh', center: [utoh.base[0], 1.38, utoh.base[2]], halfW: 0.24, halfH: 0.26, avoidSubtitle: true }],
      ASPECT_9_16,
    );
    assert.equal(framing.ok, true, `medium-react f${f} gagal safe framing: ${framing.violations.map((v) => v.message).join('; ')}`);
  }

  // 3. macro-prop (f160, f180, f204 settle, f219): WK_TableCup1 terbingkai aman
  for (const f of [160, 180, 204, 219]) {
    const cam = sampleCamera(CAMS, f);
    const framing = checkSafeFraming(
      cam,
      [{ name: 'WK_TableCup1', center: STARTER_SPOTS.tableProp, halfW: 0.08, halfH: 0.1 }],
      ASPECT_9_16,
    );
    assert.equal(framing.ok, true, `macro-prop f${f} gagal safe framing: ${framing.violations.map((v) => v.message).join('; ')}`);
  }

  // 4. counterKeeper lulus checkCounterVisibility terhadap WK_CounterTop (y=0.97)
  const vis = checkCounterVisibility(STARTER_SPOTS.counterKeeper, 1.88, 0.97, 0.32);
  assert.equal(vis.ok, true, vis.message);

  // 5. Subtitle chunk non-tumpang-tindih & tidak berkedip di tengah chunk
  const chunks = buildStarterSubtitles(WORDS, FPS);
  assert.ok(chunks.length >= 2);
  for (let i = 0; i < chunks.length - 1; i++) {
    assert.ok(chunks[i].to <= chunks[i + 1].from, `chunk ${i} dan ${i + 1} tumpang tindih`);
  }
  assert.equal(SHOTS[0].from, 0);
});

test('_starter subtitle: satu pembicara per chunk, pecah di jeda/tanda baca, tidak melewati cut maupun ekor loop', () => {
  const total = SHOTS[SHOTS.length - 1].to;
  const w = (text: string, start: number, end: number, speaker = 'bangUtoh') => ({ text, start, end, speaker });
  const inBounds = (chunks: ReturnType<typeof buildStarterSubtitles>) => {
    chunks.forEach((c, i) => {
      assert.ok(c.to > c.from, `chunk kosong: ${c.text}`);
      assert.ok(c.to <= total - 15, `subtitle menyala di ekor loop: ${c.text}`);
      assert.ok(!SHOTS.some((s) => s.from > c.from && s.from < c.to), `melewati cut: ${c.text} f${c.from}-${c.to}`);
      if (i > 0) assert.ok(chunks[i - 1].to <= c.from, `tumpang tindih: ${c.text}`);
    });
    return chunks.map((c) => `${c.speaker}: ${c.text}`);
  };

  // Ganti pembicara & tanda baca.
  assert.deepEqual(
    inBounds(buildStarterSubtitles([w('Kopinya', 0, 0.3), w('mana', 0.35, 0.6), w('Habis,', 0.8, 1.1, 'rara'), w('Bang.', 1.2, 1.5, 'rara')])),
    ['BANG UTOH: Kopinya mana', 'MBAK RARA: Habis,', 'MBAK RARA: Bang.'],
  );
  // Jeda > 0,35 dtk.
  assert.deepEqual(inBounds(buildStarterSubtitles([w('satu', 0, 0.4), w('dua', 1, 1.6)])), ['BANG UTOH: satu', 'BANG UTOH: dua']);
  // Kata di kedua sisi cut f90 tidak digabung; kata di ekor loop dipotong atau dibuang.
  assert.equal(inBounds(buildStarterSubtitles([w('sebelum', 2.6, 2.95), w('sesudah', 3.0, 3.5)])).length, 2);
  inBounds(buildStarterSubtitles([w('akhir', 8.2, 8.95)]));
  assert.deepEqual(buildStarterSubtitles([w('ekor', 8.6, 8.95)]), []);
  assert.deepEqual(buildStarterSubtitles([]), []);

  // words.json bawaan: semua kata tetap tampil dan tidak ada chunk yang hanya berkedip.
  const real = buildStarterSubtitles(WORDS, FPS);
  inBounds(real);
  assert.equal(real.map((c) => c.text).join(' '), WORDS.map((x) => x.text).join(' '));
  assert.ok(real.every((c) => c.to - c.from >= 10), JSON.stringify(real));
});

test('_starter: cangkir 3D (tampil saat rightArm = hold) tidak muncul atau hilang di tengah shot', () => {
  for (const s of SHOTS) {
    const held = (f: number) => poseFor('bangUtoh', f, sampleCamera(CAMS, f).pos).rightArm === 'hold';
    for (let f = s.from; f < s.to; f++) assert.equal(held(f), held(s.from), `${s.id} f${f}: cangkir berubah di tengah shot`);
  }
});

test('_starter: durasi kelipatan 90 f dan STARTER_OBSTACLES sama persis dengan warkop.boxes.json', () => {
  const total = SHOTS[SHOTS.length - 1].to;
  assert.equal(total % 90, 0);
  sampleCamera(CAMS, total - 1).pos.forEach((v, i) => assert.ok(Math.abs(v - sampleCamera(CAMS, 0).pos[i]) < 0.03, 'kamera tidak kembali ke f0'));
  const real = JSON.parse(readFileSync(join(process.cwd(), 'public/sets/warkop.boxes.json'), 'utf8')).boxes as typeof STARTER_OBSTACLES;
  for (const o of STARTER_OBSTACLES) assert.deepEqual(o, real.find((b) => b.name === o.name), `${o.name} beda dari set aslinya`);
});

test('cameraBasis tegak lurus & screenSpeedPx tahan titik di belakang kamera (nol NaN)', () => {
  const vertical: CamPose = { pos: [0, 5, 0], look: [0, 0, 0], fov: 35, roll: 0 };
  const basis = cameraBasis(vertical);
  for (const v of [...basis.forward, ...basis.right, ...basis.up]) {
    assert.ok(Number.isFinite(v), 'cameraBasis vertikal tidak boleh menghasilkan NaN');
  }

  const a: CamPose = { pos: [0, 1.5, 4], look: [0, 1.5, 0], fov: 40, roll: 0 };
  const bFlipped: CamPose = { pos: [0, 1.5, 4], look: [0, 1.5, 8], fov: 40, roll: 0 };
  const spd = screenSpeedPx(a, bFlipped);
  assert.ok(!Number.isNaN(spd), 'screenSpeedPx tidak boleh mengembalikan NaN saat titik probe di belakang kamera b');
});

test('expressions.ts strain eyes mengarah ke dalam (> <) konsisten dengan cat.ts', () => {
  const moves: [number, number][] = [];
  const lines: [number, number][] = [];
  const ctx = {
    save() {},
    restore() {},
    translate() {},
    rotate() {},
    beginPath() {},
    closePath() {},
    moveTo(x: number, y: number) { moves.push([x, y]); },
    lineTo(x: number, y: number) { lines.push([x, y]); },
    ellipse() {},
    arc() {},
    roundRect() {},
    fill() {},
    stroke() {},
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
  } as unknown as CanvasRenderingContext2D;

  drawFaceFeatures(ctx, {
    cx: 350,
    cy: 300,
    headW: 250,
    skin: '#f0c8a0',
    ink: '#1f192d',
    eyeStyle: 'classic',
    face: 'strain',
    blink: 0,
    facing: 0,
  });

  // Mata kiri (s=-1, ex=313): titik awal di kiri luar (x-16=297), puncak lancip di kanan dalam (x+10=323) -> '>'
  assert.ok(moves[0][0] < lines[0][0], `mata kiri strain harus membentuk '>' (awal ${moves[0][0]} < puncak ${lines[0][0]})`);
  // Mata kanan (s=+1, ex=387): titik awal di kanan luar (x+16=403), puncak lancip di kiri dalam (x-10=377) -> '<'
  assert.ok(moves[1][0] > lines[2][0], `mata kanan strain harus membentuk '<' (awal ${moves[1][0]} > puncak ${lines[2][0]})`);
});

test('_starter: ritme kamera masuk rentang motion.md (episode baru tidak mulai dari kamera beku)', () => {
  const last = SHOTS[SHOTS.length - 1];
  const rows = compareCameraToReference(analyzeCamera(CAMS, last.to, FPS));
  const out = rows.filter((r) => r.verdict === 'low' || r.verdict === 'high');
  assert.deepEqual(out.map((r) => `${r.key} ${r.verdict} ${r.ours}`), []);
});

test('GRADE_PRESETS noon & night: kurva tone naik monoton dan mengangkat hitam', () => {
  for (const id of ['noon', 'night'] as const) {
    const { curveY, curveM } = GRADE_PRESETS[id];
    assert.ok(curveY && curveM, `${id} wajib punya curveY + curveM (shader butuh keduanya)`);
    for (let i = 1; i < curveY.length; i++) assert.ok(curveY[i] > curveY[i - 1], `${id} curveY turun di knot ${i}`);
    assert.ok(curveM.every((m) => m > 0));
    assert.ok(curveY[0] >= 0.04 && curveY[6] <= 1);
  }
});
