import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { InstancedMesh, Matrix4, PropertyBinding } from 'three';
import {
  KAMPUNG_SPOTS,
  KAMPUNG_SPOT_META,
  KAMPUS_SPOTS,
  KOST_SPOTS,
  KOST_SPOT_META,
  WARKOP_LAMP_NODES,
  WARKOP_SPOTS,
  KAMPUNG_DRESSING_BOXES,
  KAMPUNG_NODE_SHIFTS,
  KAMPUNG_REPLACED_NODES,
  isDaylightOffLamp,
  isTrafficLensLit,
} from '../engine/sets';
import { loadSetBoxes } from '../engine/sets/boxesNode';
import { BUNTING_MIN_Y, DRESSING_KINDS, KAMPUNG_GRASS_Y, type DressingKind } from '../engine/sets/kampungDressing';
import { filterSetBoxes } from '../engine/sets/boxes';
import { buildDressing } from '../engine/sets/KampungDressingLayer';
import { TUFTS } from '../engine/sets/kampungDressing.data';
import { buildDressingGeometry, buntingLowestY } from '../engine/sets/kampungDressingGeo';
import { checkPropOverlap } from '../engine/core/spatial';

/**
 * Uji spot interior terhadap GLB hasil ekspor (bukan angka salinan): kotak AABB per primitive dibaca dari
 * accessor POSITION min/max + transform node (hierarki GLB set datar). AABB selalu ≥ geometri asli, jadi
 * jarak yang lolos di sini juga lolos pada raycast Blender (lihat laporan set-designer EP02).
 */
type V3 = readonly [number, number, number];
type Box = { name: string; min: [number, number, number]; max: [number, number, number] };

type GltfNode = { name?: string; mesh?: number; translation?: number[]; rotation?: number[]; scale?: number[] };
type Gltf = {
  nodes: GltfNode[];
  meshes: { primitives: { attributes: { POSITION: number } }[] }[];
  accessors: { min?: number[]; max?: number[] }[];
};

function rotate(q: number[], v: number[]): number[] {
  const [x, y, z, w] = q;
  const [vx, vy, vz] = v;
  const tx = 2 * (y * vz - z * vy);
  const ty = 2 * (z * vx - x * vz);
  const tz = 2 * (x * vy - y * vx);
  return [vx + w * tx + (y * tz - z * ty), vy + w * ty + (z * tx - x * tz), vz + w * tz + (x * ty - y * tx)];
}

function loadBoxes(file: string): Box[] {
  const buf = readFileSync(join(process.cwd(), 'public', 'sets', file));
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8')) as Gltf;
  const out: Box[] = [];
  for (const node of gltf.nodes) {
    if (node.mesh === undefined) continue;
    const t = node.translation ?? [0, 0, 0];
    const r = node.rotation ?? [0, 0, 0, 1];
    const s = node.scale ?? [1, 1, 1];
    for (const prim of gltf.meshes[node.mesh].primitives) {
      const acc = gltf.accessors[prim.attributes.POSITION];
      if (!acc.min || !acc.max) continue;
      const min: [number, number, number] = [Infinity, Infinity, Infinity];
      const max: [number, number, number] = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i < 8; i++) {
        const c = [i & 1 ? acc.max[0] : acc.min[0], i & 2 ? acc.max[1] : acc.min[1], i & 4 ? acc.max[2] : acc.min[2]];
        const p = rotate(r, [c[0] * s[0], c[1] * s[1], c[2] * s[2]]);
        for (let k = 0; k < 3; k++) {
          min[k] = Math.min(min[k], p[k] + t[k]);
          max[k] = Math.max(max[k], p[k] + t[k]);
        }
      }
      out.push({ name: node.name ?? '', min, max });
    }
  }
  return out;
}

/** Jarak horizontal (XZ) titik ke kotak; 0 bila di dalam tapak. */
const distXZ = (p: V3, b: Box) =>
  Math.hypot(Math.max(b.min[0] - p[0], 0, p[0] - b.max[0]), Math.max(b.min[2] - p[2], 0, p[2] - b.max[2]));
const overlapsY = (b: Box, y0: number, y1: number) => b.max[1] > y0 && b.min[1] < y1;
const one = (boxes: Box[], name: string) => {
  const hit = boxes.filter((b) => b.name === name);
  assert.ok(hit.length > 0, `mesh ${name} tidak ada di GLB`);
  return hit.reduce((a, b) => ({
    name,
    min: [Math.min(a.min[0], b.min[0]), Math.min(a.min[1], b.min[1]), Math.min(a.min[2], b.min[2])],
    max: [Math.max(a.max[0], b.max[0]), Math.max(a.max[1], b.max[1]), Math.max(a.max[2], b.max[2])],
  }));
};

/** Jarak minimum badan (segmen vertikal y0..y1 di XZ spot) ke kotak mana pun, kecuali nama yang dikecualikan. */
function clearance(boxes: Box[], p: V3, y0: number, y1: number, exclude: (n: string) => boolean) {
  let best = { d: Infinity, name: '' };
  for (const b of boxes) {
    if (exclude(b.name) || !overlapsY(b, y0, y1)) continue;
    const d = distXZ(p, b);
    if (d < best.d) best = { d, name: b.name };
  }
  return best;
}

const WK = loadBoxes('warkop.glb');
const KP = loadBoxes('kampus.glb');
const BODY = 0.25;
const CAT_GAP = 0.15;

test('spot Warkop berdiri: telapak di lantai dan badan ≥ 0,25 m dari geometri', () => {
  const floor = one(WK, 'WK_Floor');
  for (const key of ['center', 'counterKeeper'] as const) {
    const p = WARKOP_SPOTS[key];
    assert.ok(Math.abs(p[1] - floor.max[1]) <= 0.06, `${key} tidak menapak WK_Floor (y=${p[1]})`);
    const c = clearance(WK, p, 0.05, 1.8, (n) => n === 'WK_Floor' || (key === 'counterKeeper' && n === 'WK_CounterPallet'));
    assert.ok(c.d >= BODY, `${key} hanya ${c.d.toFixed(3)} m dari ${c.name}`);
  }
});

test('spot Warkop duduk: di atas dudukan, badan ≥ 0,25 m dari meja dan prop', () => {
  const seats = { leftTable: 'WK_BenchL', rightTableSeat: 'WK_StoolRed2' } as const;
  for (const [key, seat] of Object.entries(seats) as [keyof typeof seats, string][]) {
    const p = WARKOP_SPOTS[key];
    assert.equal(p[1], 0, `${key}: y spot duduk = telapak di lantai`);
    const top = one(WK, `${seat}${seat === 'WK_BenchL' ? '_Top' : '_Seat'}`);
    assert.ok(distXZ(p, top) === 0, `${key} tidak berada di atas ${top.name}`);
    const inset = Math.min(p[0] - top.min[0], top.max[0] - p[0], p[2] - top.min[2], top.max[2] - p[2]);
    assert.ok(inset >= 0.05, `${key} terlalu di tepi ${top.name} (${inset.toFixed(3)} m)`);
    // Badan duduk mulai dari dudukan (≈0,45 m) sampai kepala; kaki dudukan sendiri dikecualikan.
    const c = clearance(WK, p, top.max[1] + 0.02, 1.5, (n) => n.startsWith(seat) || n === 'WK_Floor');
    assert.ok(c.d >= BODY, `${key} hanya ${c.d.toFixed(3)} m dari ${c.name}`);
  }
});

test('laptopTable dan catTable tepat di permukaan meja kiri, tidak menabrak prop meja', () => {
  const table = one(WK, 'WK_TableL_Top');
  const props = WK.filter(
    (b) => b.name !== 'WK_TableL_Top' && b.min[1] >= table.max[1] - 0.01 && b.min[1] < table.max[1] + 0.3 &&
      b.max[0] > table.min[0] && b.min[0] < table.max[0] && b.max[2] > table.min[2] && b.min[2] < table.max[2],
  );
  assert.ok(props.some((b) => b.name === 'WK_TableCup1'), 'prop meja (gelas) harus terdeteksi');
  for (const key of ['laptopTable', 'catTable'] as const) {
    const p = WARKOP_SPOTS[key];
    assert.ok(Math.abs(p[1] - table.max[1]) <= 0.006, `${key} y=${p[1]} bukan permukaan meja (${table.max[1].toFixed(3)})`);
    const inset = Math.min(p[0] - table.min[0], table.max[0] - p[0], p[2] - table.min[2], table.max[2] - p[2]);
    assert.ok(inset >= 0.1, `${key} terlalu dekat tepi meja (${inset.toFixed(3)} m)`);
  }
  // Tapak laptop 0,32 × 0,22 m tidak menembus prop lain.
  const [lx, , lz] = WARKOP_SPOTS.laptopTable;
  const laptop: Box = { name: 'laptop', min: [lx - 0.16, table.max[1], lz - 0.11], max: [lx + 0.16, table.max[1] + 0.25, lz + 0.11] };
  for (const b of props) {
    const sep = Math.max(b.min[0] - laptop.max[0], laptop.min[0] - b.max[0], b.min[2] - laptop.max[2], laptop.min[2] - b.max[2]);
    assert.ok(sep >= 0, `tapak laptop menembus ${b.name}`);
  }
  assert.ok(
    lx >= table.min[0] + 0.16 && lx <= table.max[0] - 0.16 && lz + 0.11 <= table.max[2],
    'tapak laptop keluar dari meja',
  );
  // Kucing ≥ 0,15 m dari prop meja dan dari tapak laptop.
  const cat = WARKOP_SPOTS.catTable;
  for (const b of [...props, laptop]) {
    assert.ok(distXZ(cat, b) >= CAT_GAP, `catTable hanya ${distXZ(cat, b).toFixed(3)} m dari ${b.name}`);
  }
});

test('spot Warkop lama yang dipakai charlab tidak berubah diam-diam', () => {
  assert.deepEqual([...WARKOP_SPOTS.center], [-0.08, 0, -0.35]);
  assert.deepEqual([...WARKOP_SPOTS.behindCounter], [0.58, 0, -2.08]);
  assert.deepEqual([...WARKOP_SPOTS.rightTable], [1.05, 0, 0.25]);
});

test('catDesk tepat di permukaan meja dosen Lab FIK, ≥ 0,15 m dari kertas dan tepi', () => {
  const parts = KP.filter((b) => b.name === 'KP2_LectDesk');
  const desk = one(KP, 'KP2_LectDesk');
  // Kertas = primitive yang duduk di atas daun meja; alasnya = tinggi permukaan meja.
  const paper = parts.find((b) => b.min[1] > 0.7);
  assert.ok(paper, 'kertas di meja dosen tidak ditemukan');
  const p = KAMPUS_SPOTS.catDesk;
  assert.ok(Math.abs(p[1] - paper.min[1]) <= 0.006, `catDesk y=${p[1]} bukan permukaan meja (${paper.min[1].toFixed(3)})`);
  assert.ok(distXZ(p, paper) >= CAT_GAP, `catDesk hanya ${distXZ(p, paper).toFixed(3)} m dari kertas`);
  const inset = Math.min(p[0] - desk.min[0], desk.max[0] - p[0], p[2] - desk.min[2], desk.max[2] - p[2]);
  assert.ok(inset >= CAT_GAP, `catDesk terlalu dekat tepi meja (${inset.toFixed(3)} m)`);
  // Kucing di sebelah dosen: lecturerDesk ≤ 1 m dari kucing, badan ≥ 0,25 m dari meja.
  const s = KAMPUS_SPOTS.lecturerDesk;
  assert.ok(Math.hypot(s[0] - p[0], s[2] - p[2]) <= 1.0, 'lecturerDesk terlalu jauh dari catDesk');
  // Mesh skala ruangan (lantai, cangkang, plafon, kusen) dan KP2_Whiteboard dikecualikan dari uji AABB:
  // primitive chrome papan tulis ikut memuat faset bevel proyektor plafon sehingga AABB-nya melar se-ruangan.
  const c = clearance(KP, s, 0.05, 1.8, (n) =>
    ['KP2_Floor', 'KP2_Shell', 'KP2_Ceiling', 'KP2_Frames', 'KP2_Whiteboard'].includes(n),
  );
  assert.ok(c.d >= BODY, `lecturerDesk hanya ${c.d.toFixed(3)} m dari ${c.name}`);
  const board = KP.filter((b) => b.name === 'KP2_Whiteboard' && b.max[1] < 3.0);
  for (const b of board) assert.ok(distXZ(s, b) >= BODY, `lecturerDesk terlalu dekat papan tulis (${distXZ(s, b).toFixed(3)} m)`);
});

test('node lampu gantung Warkop ditemukan setelah GLTFLoader menyaring nama (ayun bohlam benar-benar terpasang)', () => {
  const buf = readFileSync(join(process.cwd(), 'public', 'sets', 'warkop.glb'));
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8')) as Gltf;
  const loaded = new Set(gltf.nodes.map((n) => PropertyBinding.sanitizeNodeName(n.name ?? '')));
  assert.equal(WARKOP_LAMP_NODES.length, 3);
  for (const parts of WARKOP_LAMP_NODES) {
    for (const raw of parts) {
      assert.ok(loaded.has(raw) || loaded.has(PropertyBinding.sanitizeNodeName(raw)), `${raw} ada di warkop.glb`);
    }
  }
});

test('v2.1 regresi KOST_SPOTS: menapak KS_Floor, di dalam dinding kamar, dan ≥ 0,25 m dari furnitur kost.glb', () => {
  const KS = loadBoxes('kost.glb');
  const floor = one(KS, 'KS_Floor');
  const wallL = one(KS, 'KS_SideWall_L');
  const wallR = one(KS, 'KS_SideWall_R');
  const wallB = one(KS, 'KS_BackWall');
  for (const [key, p] of Object.entries(KOST_SPOTS)) {
    assert.ok(Math.abs(p[1] - floor.max[1]) <= 0.06, `KOST_SPOTS.${key} tidak menapak KS_Floor (y=${p[1]})`);
    assert.ok(p[0] > wallL.max[0] + BODY && p[0] < wallR.min[0] - BODY, `KOST_SPOTS.${key} terlalu dekat dinding samping`);
    assert.ok(p[2] > wallB.max[2] + BODY, `KOST_SPOTS.${key} terlalu dekat dinding belakang`);
    const c = clearance(KS, p, 0.05, 1.8, (n) => ['KS_Floor', 'KS_Rug', 'KS_Ceiling'].includes(n));
    assert.ok(c.d >= BODY, `KOST_SPOTS.${key} hanya ${c.d.toFixed(3)} m dari ${c.name}`);
  }
  assert.equal(KOST_SPOT_META.desk?.seatY, 0.49);
  assert.equal(KOST_SPOT_META.desk?.tableTopY, 0.79);
  assert.equal(KOST_SPOT_META.bedside?.seatY, 0.54);
});

test('v2.1/v3.0 regresi KAMPUNG_SPOT_META.warkopCounter sesuai posisi depan etalase (tanpa ergonomicBaseY konter belakang)', () => {
  assert.deepEqual([...KAMPUNG_SPOTS.warkopCounter], [0.85, 0, 0.35]);
  assert.equal(KAMPUNG_SPOT_META.warkopCounter?.ergonomicBaseY, undefined);
  assert.equal(KAMPUNG_SPOT_META.warkopCounter?.tableTopY, 0.97);
});

const POLISH = KAMPUNG_DRESSING_BOXES;
const KG_RAW = loadSetBoxes('kampung', process.cwd(), { dressing: false });
const BAKMIE_STAGE = { min: [-19.5, 9.3], max: [-6.8, 21.0] } as const;
const isWallMounted = (n: string) => /^KG_Polish_(Wall|Plinth)_/.test(n);

test('poles kampung: dressing padat menjauhi semua KAMPUNG_SPOTS dan panggung Bakmie Tio', () => {
  for (const b of POLISH) {
    for (const [name, p] of Object.entries(KAMPUNG_SPOTS) as [string, V3][]) {
      if (!overlapsY(b, p[1] + 0.05, p[1] + 1.9)) continue;
      const min = isWallMounted(b.name) ? 0.25 : 0.9;
      assert.ok(distXZ(p, b) >= min, `${b.name} hanya ${distXZ(p, b).toFixed(2)} m dari ${name}`);
    }
    if (isWallMounted(b.name)) continue;
    const inStage = b.max[0] > BAKMIE_STAGE.min[0] && b.min[0] < BAKMIE_STAGE.max[0] && b.max[2] > BAKMIE_STAGE.min[1] && b.min[2] < BAKMIE_STAGE.max[1];
    assert.ok(!inStage, `${b.name} masuk panggung Area Pedagang`);
  }
});

test('poles kampung: prop warga tidak berdiri di jalan/jalur jalan kaki, tidak saling tembus, dan tidak menembus bangunan', () => {
  const props = POLISH.filter((b) => b.name.startsWith('KG_Polish_Props_'));
  assert.ok(props.length > 100);
  assert.deepEqual(checkPropOverlap(props, 0.03).violations, []);
  // [x0, x1, z0, z1] badan jalan & gang (AABB node jalan tunggal di GLB)
  const roads = ['KG_AsphaltRoad_Main', 'KG_BackAvenue_North', 'KG_FarNorthRoad', 'KG_P5_Park_PathNorth', 'KG_P5_Park_PathWest', 'KG_P5_Park_PathEast', 'KG_Exp_SE_GangMelati']
    .map((n) => KG_RAW.find((b) => b.name === n)!);
  const solid = KG_RAW.filter((b) => /_(Body|Body_\d|Tower|Door)$|^KG_TreeTrunk|PowerPole|LampPost|^KG_P5_(PosRonda_Base|Mot_)/.test(b.name));
  for (const p of props) {
    for (const r of [...roads, ...solid]) {
      const hit = p.max[0] > r.min[0] && p.min[0] < r.max[0] && p.max[2] > r.min[2] && p.min[2] < r.max[2];
      // Pohon jalan yang digeser diuji pada posisi barunya di tes berikut.
      if (hit && KAMPUNG_NODE_SHIFTS[r.name]) continue;
      assert.ok(!hit, `${p.name} menembus ${r.name}`);
    }
  }
});

test('poles kampung: pohon tidak lagi tumbuh di badan jalan, dan bebas dari bangunan & prop', () => {
  const world = loadSetBoxes('kampung');
  const trunks = world.filter((b) => b.name.startsWith('KG_TreeTrunk_'));
  const roads = world.filter((b) => ['KG_AsphaltRoad_Main', 'KG_BackAvenue_North', 'KG_FarNorthRoad'].includes(b.name));
  const inRoad = (list: readonly Box[]) => list.filter((t) => roads.some((r) => {
    const c = [(t.min[0] + t.max[0]) / 2, (t.min[2] + t.max[2]) / 2];
    return c[0] > r.min[0] && c[0] < r.max[0] && c[1] > r.min[2] && c[1] < r.max[2];
  })).map((t) => t.name);
  assert.equal(inRoad(KG_RAW.filter((b) => b.name.startsWith('KG_TreeTrunk_'))).length, 11, 'cacat asal di GLB mentah');
  assert.deepEqual(inRoad(trunks), []);
  const solid = world.filter((b) => /_Body(_\d)?$|^KG_Polish_Props_|PowerPole|LampPost/.test(b.name));
  for (const t of trunks) for (const s of solid) {
    assert.ok(!(t.max[0] > s.min[0] && t.min[0] < s.max[0] && t.max[2] > s.min[2] && t.min[2] < s.max[2]), `${t.name} menembus ${s.name}`);
  }
});

test('poles kampung: bangunan selatan tidak lagi melayang di atas rumput (y = -0,06)', () => {
  const bodies = KG_RAW.filter((b) => /^KG_(HouseSouth(Mid)?_\d+_Body|RukoSouth[EW]_Body_\d|P5_PosRonda_Base)$/.test(b.name));
  assert.ok(bodies.length >= 24);
  for (const b of bodies) {
    const p = KAMPUNG_DRESSING_BOXES.find((q) => q.name.startsWith('KG_Polish_Plinth_') && q.min[0] < b.min[0] && q.max[0] > b.max[0] && q.min[2] < b.min[2] && q.max[2] > b.max[2]);
    assert.ok(p && p.min[1] < KAMPUNG_GRASS_Y && p.max[1] >= b.min[1], `${b.name} tanpa pondasi`);
  }
});

test('poles kampung: rumput & bunga tidak menginjak spot, panggung bakmie, atau badan jalan', () => {
  const spots = Object.values(KAMPUNG_SPOTS) as V3[];
  const roads = KG_RAW.filter((b) => ['KG_AsphaltRoad_Main', 'KG_BackAvenue_North', 'KG_P7_PedagangFloor_Slab', 'KG_P5_Court_Outer', 'KG_P7_ParkirFloor_Slab'].includes(b.name));
  assert.ok(TUFTS.length / 3 > 3000 && TUFTS.length / 3 <= 8000, 'anggaran instance rumput');
  for (let i = 0; i < TUFTS.length; i += 3) {
    const [x, z] = [TUFTS[i], TUFTS[i + 1]];
    assert.ok(spots.every((s) => Math.hypot(s[0] - x, s[2] - z) > 0.85), `rumput di spot (${x}, ${z})`);
    assert.ok(!(x > BAKMIE_STAGE.min[0] && x < BAKMIE_STAGE.max[0] && z > BAKMIE_STAGE.min[1] && z < BAKMIE_STAGE.max[1]));
    assert.ok(roads.every((r) => x < r.min[0] || x > r.max[0] || z < r.min[2] || z > r.max[2]), `rumput di jalan (${x}, ${z})`);
  }
});

test('poles kampung: geometri prop muat di kotak tabrakannya, menapak tanah, dan umbul bendera di atas kepala', () => {
  for (const [kind, [w, h, d]] of Object.entries(DRESSING_KINDS) as [DressingKind, V3][]) {
    const g = buildDressingGeometry(kind);
    g.computeBoundingBox();
    const { min, max } = g.boundingBox!;
    const e = 0.005;
    assert.ok(min.x >= -w / 2 - e && max.x <= w / 2 + e, `${kind} lebar ${min.x.toFixed(3)}..${max.x.toFixed(3)}`);
    assert.ok(min.z >= -d / 2 - e && max.z <= d / 2 + e, `${kind} tebal ${min.z.toFixed(3)}..${max.z.toFixed(3)}`);
    assert.ok(max.y <= h + e, `${kind} tinggi ${max.y.toFixed(3)}`);
    assert.ok(Math.abs(min.y) <= 0.03, `${kind} melayang/tenggelam ${min.y.toFixed(3)}`);
    g.dispose();
  }
  assert.ok(buntingLowestY(5) >= BUNTING_MIN_Y, `bendera turun sampai ${buntingLowestY(5).toFixed(2)}`);
});

test('poles kampung: satu lensa lampu lalu lintas menyala, lampu jalan padam saat siang, node & hide-prefix sinkron dengan GLB', () => {
  for (const pole of ['KG_P6_TrafficLight_East', 'KG_P6_TrafficLight_West', 'KG2_P6_TrafficLight_PendN', 'KG2_P6_TrafficLight_PendS']) {
    assert.equal(['Red', 'Yel', 'Grn'].filter((l) => isTrafficLensLit(`${pole}_${l}`)).length, 1, pole);
  }
  assert.ok(isDaylightOffLamp('KG_StreetBulb_04') && isDaylightOffLamp('KG_P5_PosRonda_Lamp'));
  assert.ok(!isDaylightOffLamp('KG_Grb_BakmieTio_LampBulb') && !isDaylightOffLamp('KG_WK_LampBulb_0.0'));
  const names = new Set(KG_RAW.map((b) => b.name));
  for (const n of Object.keys(KAMPUNG_NODE_SHIFTS)) {
    assert.ok(names.has(n), `${n} tidak ada di GLB`);
    assert.equal(PropertyBinding.sanitizeNodeName(n), n, `${n} berubah nama saat dimuat GLTFLoader`);
  }
  for (const h of KAMPUNG_REPLACED_NODES) assert.ok(KG_RAW.some((b) => b.name.startsWith(h)), h);
});

/** Transform + warna tiap instance yang benar-benar dirender (tanpa langit: butuh kanvas browser). */
function renderedDressing(time: 'day' | 'night', hide: string[]): Map<string, number> {
  const { root, dispose } = buildDressing(time, ['KG_Polish_Sky', 'KG_Polish_Hills', 'KG_Polish_Grass', 'KG_Polish_Stones', ...hide]);
  const out = new Map<string, number>();
  const m = new Matrix4();
  root.traverse((o) => {
    if (!(o instanceof InstancedMesh)) return;
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, m);
      const c = o.instanceColor ? Array.from(o.instanceColor.array.slice(i * 3, i * 3 + 3)) : [];
      const key = [o.name, ...m.elements, ...c].join();
      out.set(key, (out.get(key) ?? 0) + 1);
    }
  });
  dispose();
  return out;
}

test('audit F3: hideNames satuan/jenis menyembunyikan item yang sama di render dan audit, item lain tidak berubah', () => {
  const total = (r: Map<string, number>) => [...r.values()].reduce((a, b) => a + b, 0);
  for (const time of ['day', 'night'] as const) {
    const all = renderedDressing(time, []);
    const wall = KAMPUNG_DRESSING_BOXES.filter((b) => b.name.startsWith('KG_Polish_Wall_'));
    const cases: [string, number][] = [
      ['KG_Polish_Props_pole_164', 1],
      ['KG_Polish_Props_pole', KAMPUNG_DRESSING_BOXES.filter((b) => b.name.startsWith('KG_Polish_Props_pole')).length],
      ['KG_Polish_Plinth_002', 1],
      ['KG_Polish_Bunting_001', 1],
      ['KG_Polish_Wall_003', 2], // kusen + kaca
      ['KG_Polish_Props', KAMPUNG_DRESSING_BOXES.filter((b) => b.name.startsWith('KG_Polish_Props_')).length],
    ];
    assert.ok(wall.length > 3);
    for (const [name, meshes] of cases) {
      assert.ok(filterSetBoxes(KAMPUNG_DRESSING_BOXES, { hideNames: [name] }).length < KAMPUNG_DRESSING_BOXES.length, `${name} di audit`);
      const left = renderedDressing(time, [name]);
      assert.equal(total(all) - total(left), meshes, `${name} (${time}) di render`);
      for (const [key, n] of left) assert.ok((all.get(key) ?? 0) >= n, `${name} (${time}) mengubah item lain`);
    }
  }
});

test('audit F3: hideNames yang kosong setelah sanitasi tidak menyembunyikan seluruh dunia', () => {
  for (const h of ['.', ' ', '[]', ':/']) {
    assert.equal(filterSetBoxes(KAMPUNG_DRESSING_BOXES, { hideNames: [h] }).length, KAMPUNG_DRESSING_BOXES.length, JSON.stringify(h));
  }
});

test('audit F4: tes episode memuat dunia kampung lewat loadSetBoxes, bukan sidecar mentah', () => {
  for (const f of ['borong-puding-1999', 'gudang-nomor-satu-2017', 'uang-500-ribu-nempel-tembok']) {
    const path = join(process.cwd(), 'tests', `${f}-spatial.test.ts`);
    if (!existsSync(path)) continue; // episode lokal, dihapus setelah selesai
    const src = readFileSync(path, 'utf8');
    assert.ok(!src.includes('kampung.boxes.json') && src.includes("loadSetBoxes('kampung')"), f);
  }
  const world = new Set(loadSetBoxes('kampung').map((b) => b.name));
  assert.ok(KAMPUNG_DRESSING_BOXES.every((b) => world.has(b.name)));
});
