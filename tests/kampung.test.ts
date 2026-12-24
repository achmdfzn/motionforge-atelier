import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { KAMPUNG_SPOTS, KAMPUS_SPOTS, LABIRIN_GROUND_Y, LABIRIN_WALL_TOP_Y, shouldHideGlbNode } from '../engine/sets';
import { loadSetBoxes } from '../engine/sets/boxesNode';
import { CAST_PRESETS, buildFactors } from '../engine/cast/nusantara';

type V3 = readonly [number, number, number];
const spots = Object.entries(KAMPUNG_SPOTS) as [string, V3][];

/** Ketinggian lantai sah di atas tanah (m). Selain ini, spot harus berada di tanah/trotoar/teras (0..0.16 m). */
const ELEVATED = {
  2.8: 'atap kanopi Warkop',
  3.48: 'balkon lantai 2 Kos',
  3.75: 'lantai 2 sekolah',
  7.35: 'lantai 3 sekolah',
  4.15: 'lantai 2 Gedung FIK',
  8.15: 'lantai 3 Gedung FIK',
} as const;

test('setiap KAMPUNG_SPOTS berdiri di tanah atau di lantai bertingkat yang sah', () => {
  for (const [name, [, y]] of spots) {
    if (y <= 0.16) {
      assert.ok(y >= -0.01, `${name} tenggelam di bawah tanah (y=${y})`);
      continue;
    }
    const ok = Object.keys(ELEVATED).some((h) => Math.abs(Number(h) - y) < 0.011);
    assert.ok(ok, `${name} melayang di y=${y}: bukan tinggi lantai yang dikenal`);
  }
});

test('setiap KAMPUNG_SPOTS berada di dalam batas dunia Kampung v2 (264 × 220 m)', () => {
  for (const [name, [x, y, z]] of spots) {
    assert.ok([x, y, z].every(Number.isFinite), `${name} bukan angka`);
    assert.ok(Math.abs(x) <= 132, `${name} di luar batas X (x=${x})`);
    assert.ok(z >= -120 && z <= 100, `${name} di luar batas Z (z=${z})`);
  }
});

test('spot lantai atas Gedung FIK dan sekolah berada di dalam tapak gedungnya', () => {
  for (const [name, [x, y, z]] of spots) {
    if (Math.abs(y - 4.15) < 0.011 || Math.abs(y - 8.15) < 0.011) {
      assert.ok(x > 7 && x < 22.8 && z < -0.5 && z > -14.5, `${name} di luar tapak FIK (x=${x}, z=${z})`);
    }
    if (Math.abs(y - 3.75) < 0.011 || Math.abs(y - 7.35) < 0.011) {
      assert.ok(x > 90 && x < 128 && z < -16 && z > -28, `${name} di luar tapak sekolah (x=${x}, z=${z})`);
    }
  }
});

/** Tapak bangunan di sekitar gang dan plaza FIK dalam koordinat Blender (X timur, Y utara): [x0, y0, x1, y1]. */
const FOOTPRINTS: Record<string, readonly [number, number, number, number]> = {
  'Gedung FIK': [7.0, 0.5, 22.8, 14.5],
  'Pos Satpam FIK': [16.63, -1.63, 18.38, 0.13],
  'Kos Putra': [-16.0, -2.3, -8.4, 2.85],
  Masjid: [-25.8, -2.0, -20.2, 3.6],
  HouseRow1_04: [-26.7, 6.9, -21.3, 11.5],
  HouseRow1_06: [-10.7, 6.9, -5.3, 11.5],
  'SideBuilding W1': [-82.0, 2.5, -72.0, 14.5],
  'SideBuilding E1': [72.0, 2.5, 82.0, 14.5],
};

test('gangGapura, posSatpam, halteKampus tidak masuk tapak bangunan (jarak badan 0,25 m)', () => {
  const r = 0.25;
  for (const key of ['gangGapura', 'posSatpam', 'halteKampus'] as const) {
    const [x, , z] = KAMPUNG_SPOTS[key];
    const by = -z; // Three.js z = -Blender Y
    for (const [fp, [x0, y0, x1, y1]] of Object.entries(FOOTPRINTS)) {
      const inside = x > x0 - r && x < x1 + r && by > y0 - r && by < y1 + r;
      assert.ok(!inside, `${key} (X ${x}, Y ${by}) masuk tapak ${fp}`);
    }
  }
  const [gx, gy, gz] = KAMPUNG_SPOTS.gangGapura;
  assert.ok(gx > -19.8 && gx < -16.5 && -gz > -3.6 && -gz < 15.35 && gy === 0.03, 'gangGapura harus di paving Gang Gapura');
  const [hx, hy, hz] = KAMPUNG_SPOTS.halteKampus;
  assert.ok(hx > 18.1 && hx < 21.5 && -hz > -3.62 && -hz < -2.28 && hy === 0.16, 'halteKampus harus di peron halte');
  const [sx, sy, sz] = KAMPUNG_SPOTS.posSatpam;
  assert.ok(sx > 7 && sx < 22.8 && -sz > -2.0 && -sz < 0.5 && sy === 0.08, 'posSatpam harus di paving plaza FIK');
});

test('spot yang dipakai produksi tidak berubah diam-diam', () => {
  assert.deepEqual([...KAMPUNG_SPOTS.bakmieTioVendor], [-13.02, 0.04, 18.38]);
  assert.deepEqual([...KAMPUNG_SPOTS.esBuahYuniVendor], [-9.62, 0.04, 18.38]);
  assert.deepEqual([...KAMPUNG_SPOTS.pakUjangPatrol], [-10.85, 0, 11.4]);
  assert.deepEqual([...KAMPUNG_SPOTS.kampusLab], [...KAMPUNG_SPOTS.kampusLab2]);
});

/** Spot KAMPUS_SPOTS yang sengaja berada di permukaan furnitur, bukan di lantai (diuji di sets-spots.test.ts). */
const KAMPUS_SURFACE_SPOTS = new Set(['catDesk']);

test('KAMPUS_SPOTS berada di lantai Lab Komputer FIK dan di dalam ruangannya', () => {
  for (const [name, [x, y, z]] of Object.entries(KAMPUS_SPOTS) as [string, V3][]) {
    if (!KAMPUS_SURFACE_SPOTS.has(name)) assert.equal(y, 0, `${name} harus di lantai lab`);
    assert.ok(Math.abs(x) < 4.2 && Math.abs(z) < 3.7, `${name} di luar ruangan lab (x=${x}, z=${z})`);
  }
});

test('buildFactors: regular tetap identitas sehingga karakter lain tidak berubah', () => {
  assert.deepEqual(buildFactors({}), { torso: 1, limb: 1, belly: 0, armOut: 0, hipOut: 0, apron: 1 });
  assert.deepEqual(buildFactors({ build: 'regular' }), buildFactors({}));
  const big = buildFactors({ build: 'big' });
  const slim = buildFactors({ build: 'slim' });
  assert.ok(big.torso > 1 && big.limb > 1 && big.armOut > 0, 'big lebih besar dari regular');
  assert.ok(slim.torso < 1 && slim.limb < 1, 'slim lebih ramping dari regular');
  for (const [id, spec] of Object.entries(CAST_PRESETS)) {
    const expected = id === 'tio' ? 'big' : id === 'nay' ? 'slim' : 'regular';
    assert.equal(spec.build ?? 'regular', expected, `${id} seharusnya build ${expected}`);
  }
});

test('revisi Tio: tanpa topi, kacamata tebal, kulit gelap, badan besar', () => {
  const tio = CAST_PRESETS.tio;
  assert.equal(tio.headgear, 'none');
  assert.equal(tio.glasses, true);
  assert.equal(tio.glassesStyle, 'thick');
  assert.equal(tio.build, 'big');
  const lum = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
  };
  assert.ok(lum(tio.skin) < 0.5, `kulit Tio harus sawo matang gelap (luminans ${lum(tio.skin).toFixed(2)})`);
});

test('v4.0 KampungSet real-life expansion & KG_Labirin_* integration + hide-prefix isolation', () => {
  const boxes = loadSetBoxes('kampung');
  const byName = (n: string) => boxes.find((b) => b.name === n);

  // 1. Semua 7 spot labirin & 2 spot perluasan SE berada pada elevasi ground sah
  for (const k of [
    'labirinStart',
    'labirinLvl1',
    'labirinLvl2',
    'labirinLvl3',
    'labirinFinish',
    'labirinJuri',
    'labirinPenonton',
  ] as const) {
    assert.equal(KAMPUNG_SPOTS[k][1], LABIRIN_GROUND_Y, `${k} harus berada di y=${LABIRIN_GROUND_Y}`);
  }
  assert.equal(KAMPUNG_SPOTS.balaiRt04[1], 0.16);
  assert.equal(KAMPUNG_SPOTS.gangMelati[1], 0.02);

  // 2. Tinggi dinding labirin (0.72..0.85 m) sinkron persis dengan AABB GLB (<= 0.002 m) & koridor >= 1.05 m
  const div23E = byName('KG_Labirin_Wall_Div23_E');
  assert.ok(div23E, 'KG_Labirin_Wall_Div23_E wajib ada di kampung.boxes.json');
  assert.ok(Math.abs(div23E.max[1] - LABIRIN_WALL_TOP_Y) <= 0.002, `Wall top ${div23E.max[1]} != ${LABIRIN_WALL_TOP_Y}`);
  const wallHeight = div23E.max[1] - LABIRIN_GROUND_Y;
  assert.ok(wallHeight >= 0.72 && wallHeight <= 0.85, `Tinggi dinding kardus ${wallHeight}m di luar 0.72..0.85m`);

  const frontMid = byName('KG_Labirin_Wall_Front_Mid');
  const div12W = byName('KG_Labirin_Wall_Div12_W');
  const div23W = byName('KG_Labirin_Wall_Div23_W');
  assert.ok(frontMid && div12W && div23W);
  const lvl1ClearZ = div12W.min[2] - frontMid.max[2];
  const lvl2ClearZ = div23W.min[2] - div12W.max[2];
  assert.ok(lvl1ClearZ >= 1.05 && lvl2ClearZ >= 1.05, `Lebar lorong harus >= 1.05 m (dapat ${lvl1ClearZ.toFixed(2)}, ${lvl2ClearZ.toFixed(2)})`);

  // 3. Prefiks KG_Labirin_ memfilter seluruh node labirin dengan bersih tanpa memengaruhi node lain
  const labirinNodes = boxes.filter((b) => b.name.startsWith('KG_Labirin_'));
  assert.ok(labirinNodes.length >= 20);
  for (const n of labirinNodes) {
    assert.equal(shouldHideGlbNode(n.name, ['KG_Labirin_']), true, `${n.name} harus ter-hide oleh ['KG_Labirin_']`);
  }
  assert.equal(shouldHideGlbNode('KG_WK_CounterTop', ['KG_Labirin_']), false);
  assert.equal(shouldHideGlbNode('KG_Exp_SE_BalaiRT04', ['KG_Labirin_']), false);

  // 4. Node perluasan real-life kampung hadir, nol mesh kucing 3D, & audit Blender nol pelanggaran
  assert.ok(byName('KG_Exp_SE_BalaiRT04') && byName('KG_Exp_SE_WarungBuRT') && byName('KG_Exp_SE_GangMelati'));
  assert.ok(byName('KG_Exp_SE_Cables') && byName('KG_Exp_SW_Cables'));
  assert.equal(boxes.some((b) => /Cat3D|MeshCat|Kucing3D/i.test(b.name)), false);

  const auditPath = path.join(process.cwd(), 'assets', 'sets', 'kampung_v4_audit.json');
  const audit = JSON.parse(fs.readFileSync(auditPath, 'utf8')) as {
    floating_violations: unknown[];
    material_violations: unknown[];
    max_gap_m: number;
  };
  assert.equal(audit.floating_violations.length, 0, 'Audit Blender v4 tidak boleh ada objek melayang');
  assert.equal(audit.material_violations.length, 0, 'Audit Blender v4 tidak boleh ada material kilap plastik');
  assert.ok(audit.max_gap_m <= 0.002);
});
