/**
 * Generator penempatan dressing runtime `<KampungSet />` -> `engine/sets/kampungDressing.data.ts`.
 *
 * Segitiga asli `public/sets/kampung.glb` di-raster ke peta hunian XZ 0,1 m (AABB tidak cukup: banyak mesh
 * gabungan seperti `KG2_Road_Curbs` membentang se-dunia), lalu rumput & prop hanya ditaruh di tanah kosong,
 * di luar spot, jalur pintu, dan panggung Area Pedagang. Deterministik: hasil identik untuk GLB yang sama.
 *
 * Jalankan setelah ekspor Blender: node assets/sets/build_kampung_dressing.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const GROUND = -0.06;
const CELL = 0.1;
const X0 = -132, Z0 = -120, NX = 2640, NZ = 2200;

// ---------------------------------------------------------------- GLB
const buf = readFileSync(join(ROOT, 'public/sets/kampung.glb'));
const jsonLen = buf.readUInt32LE(12);
const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
const bin = buf.subarray(28 + jsonLen);
const COMP = { 5121: [1, 'readUInt8'], 5123: [2, 'readUInt16LE'], 5125: [4, 'readUInt32LE'], 5126: [4, 'readFloatLE'] };
const cache = new Map();
function read(idx, n) {
  if (cache.has(idx)) return cache.get(idx);
  const a = gltf.accessors[idx];
  const v = gltf.bufferViews[a.bufferView];
  const [size, fn] = COMP[a.componentType];
  const stride = v.byteStride ?? size * n;
  const base = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const out = new Float64Array(a.count * n);
  for (let i = 0; i < a.count; i++) for (let k = 0; k < n; k++) out[i * n + k] = bin[fn](base + i * stride + k * size);
  cache.set(idx, out);
  return out;
}
function xform(node, p) {
  const [sx, sy, sz] = node.scale ?? [1, 1, 1];
  const [x, y, z, w] = node.rotation ?? [0, 0, 0, 1];
  const [tx, ty, tz] = node.translation ?? [0, 0, 0];
  const v = [p[0] * sx, p[1] * sy, p[2] * sz];
  const a = 2 * (y * v[2] - z * v[1]), b = 2 * (z * v[0] - x * v[2]), c = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * a + (y * c - z * b) + tx, v[1] + w * b + (z * a - x * c) + ty, v[2] + w * c + (x * b - y * a) + tz];
}

/** Tandai sel yang ditempati geometri pada rentang tinggi (y0, y1). */
function raster(y0, y1, skip) {
  const g = new Uint8Array(NX * NZ);
  const mark = (x, z) => {
    const i = Math.floor((x - X0) / CELL), j = Math.floor((z - Z0) / CELL);
    if (i >= 0 && j >= 0 && i < NX && j < NZ) g[j * NX + i] = 1;
  };
  for (const node of gltf.nodes) {
    if (node.mesh === undefined || skip(node.name)) continue;
    for (const prim of gltf.meshes[node.mesh].primitives) {
      const src = read(prim.attributes.POSITION, 3);
      const pos = [];
      for (let i = 0; i < src.length; i += 3) pos.push(xform(node, [src[i], src[i + 1], src[i + 2]]));
      const idx = prim.indices === undefined ? pos.map((_, i) => i) : read(prim.indices, 1);
      for (let t = 0; t + 2 < idx.length; t += 3) {
        const [a, b, c] = [pos[idx[t]], pos[idx[t + 1]], pos[idx[t + 2]]];
        const lo = Math.min(a[1], b[1], c[1]), hi = Math.max(a[1], b[1], c[1]);
        if (hi <= y0 || lo >= y1) continue;
        if (node.name === 'KG2_Musala_Taman' && hi < 0.06) continue; // pelat rumput taman = tanah
        const len = Math.max(Math.hypot(a[0] - b[0], a[2] - b[2]), Math.hypot(b[0] - c[0], b[2] - c[2]), Math.hypot(a[0] - c[0], a[2] - c[2]));
        const n = Math.max(1, Math.ceil(len / 0.07));
        for (let i = 0; i <= n; i++) {
          for (let j = 0; j <= n - i; j++) {
            const u = i / n, v = j / n, w = 1 - u - v;
            const y = a[1] * w + b[1] * u + c[1] * v;
            if (y > y0 - 0.02 && y < y1 + 0.02) mark(a[0] * w + b[0] * u + c[0] * v, a[2] * w + b[2] * u + c[2] * v);
          }
        }
      }
    }
  }
  return g;
}

const isGround = (n) => n === 'KG2_Ground_Grass' || n === 'KG2_Ground_OuterRing' || n.startsWith('KG_P5_Mountain_') || n.startsWith('KG_P5_Cloud_');
/** Pohon yang tumbuh di atas badan jalan: dipindah ke bahu jalan. */
const ROAD_TREES = Array.from({ length: 11 }, (_, i) => i + 14);
const isRoadTree = (n) => ROAD_TREES.some((i) => n === `KG_TreeTrunk_${i}` || n === `KG_TreeCrownMain_${i}`);

const low = raster(-0.05, 1.9, (n) => isGround(n) || isRoadTree(n));
const high = raster(2.3, 5.2, (n) => isGround(n) || isRoadTree(n) || /Cable/.test(n));

/** Peta jarak terpotong (chamfer) ke geometri terdekat, dalam meter. */
function distance(g) {
  const d = new Float32Array(g.length).fill(9);
  for (let i = 0; i < g.length; i++) if (g[i]) d[i] = 0;
  const relax = (i, j, di, dj, w) => {
    const a = i + di, b = j + dj;
    if (a < 0 || b < 0 || a >= NX || b >= NZ) return;
    const v = d[b * NX + a] + w;
    if (v < d[j * NX + i]) d[j * NX + i] = v;
  };
  const D = CELL * Math.SQRT2;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { relax(i, j, -1, 0, CELL); relax(i, j, 0, -1, CELL); relax(i, j, -1, -1, D); relax(i, j, 1, -1, D); }
  for (let j = NZ - 1; j >= 0; j--) for (let i = NX - 1; i >= 0; i--) { relax(i, j, 1, 0, CELL); relax(i, j, 0, 1, CELL); relax(i, j, 1, 1, D); relax(i, j, -1, 1, D); }
  return d;
}
const dist = distance(low);
const at = (g, x, z) => {
  const i = Math.floor((x - X0) / CELL), j = Math.floor((z - Z0) / CELL);
  return i < 0 || j < 0 || i >= NX || j >= NZ ? 0 : g[j * NX + i];
};

// ---------------------------------------------------------------- Zona larangan
const spotSrc = readFileSync(join(ROOT, 'engine/sets/KampungSet.tsx'), 'utf8').split('export const KAMPUNG_SPOTS')[1].split('} as const')[0];
const SPOTS = [...spotSrc.matchAll(/^\s+(\w+): \[(-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/gm)].map((m) => [+m[2], +m[4]]);
if (SPOTS.length < 50) throw new Error(`KAMPUNG_SPOTS hanya terbaca ${SPOTS.length}`);
/** [x0, x1, z0, z1]: panggung Bakmie Tio & Es Buah (termasuk antrean dan kamera), arena labirin. */
const KEEP_OUT = [[-19.5, -6.8, 9.3, 21.0], [48.9, 71.2, 10.8, 21.8]];
const boxes = JSON.parse(readFileSync(join(ROOT, 'public/sets/kampung.boxes.json'), 'utf8')).boxes;
const doors = boxes.filter((b) => /^KG_House(South|SouthMid|Row1|Row2)_\d+_Door$/.test(b.name)).map((b) => {
  const south = b.name.includes('South');
  return { x: (b.min[0] + b.max[0]) / 2, z: south ? b.min[2] : b.max[2], dir: south ? -1 : 1 };
});
const inDoorLane = (x, z, half, reach) => doors.some((d) => Math.abs(x - d.x) < half && (z - d.z) * d.dir > -0.1 && (z - d.z) * d.dir < reach);
const inKeepOut = (x, z, m = 0) => KEEP_OUT.some(([a, b, c, d]) => x > a - m && x < b + m && z > c - m && z < d + m);
const nearSpot = (x, z, r) => SPOTS.some(([a, b]) => Math.hypot(a - x, b - z) < r);

function rng(seed) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r2 = (v) => Math.round(v * 100) / 100;

// ---------------------------------------------------------------- 1. Geser node
const shifts = {};
const bb = (n) => boxes.find((b) => b.name === n);
for (const i of ROAD_TREES) {
  const t = bb(`KG_TreeTrunk_${i}`), c = bb(`KG_TreeCrownMain_${i}`);
  let best = null;
  for (let dx = -6; dx <= 6; dx += 0.25) {
    for (let dz = -4; dz <= 4; dz += 0.25) {
      const cost = Math.hypot(dx, dz * 0.6);
      if (best && cost >= best.cost) continue;
      const tx = (t.min[0] + t.max[0]) / 2 + dx, tz = (t.min[2] + t.max[2]) / 2 + dz;
      if (at(dist, tx, tz) < 0.95 || nearSpot(tx, tz, 2) || inKeepOut(tx, tz, 1) || inDoorLane(tx, tz, 1.1, 4)) continue;
      let ok = true;
      for (let x = c.min[0] + dx; ok && x <= c.max[0] + dx; x += 0.1) for (let z = c.min[2] + dz; z <= c.max[2] + dz; z += 0.1) if (at(high, x, z)) { ok = false; break; }
      if (ok) best = { cost, dx, dz };
    }
  }
  if (!best) throw new Error(`Tidak ada bahu jalan bebas untuk pohon ${i}`);
  for (const n of [t.name, c.name]) shifts[n] = [best.dx, GROUND, best.dz];
}
// Objek yang melayang 6 cm di atas rumput (alas y = 0, rumput y = -0,06) diturunkan ke tanah.
for (const b of boxes) {
  if (/^KG2_RL_Court_(Fence[NEW]_\d|SpandukN)|^KG_P6_(TrashSet_Barat|RambuParkir)_|^KG2_RL_Bush_01$/.test(b.name)) shifts[b.name] = [0, GROUND, 0];
}
for (const b of boxes) {
  const m = /^KG_TreeTrunk_(\d+)$/.exec(b.name);
  if (!m || shifts[b.name]) continue;
  const x = (b.min[0] + b.max[0]) / 2, z = (b.min[2] + b.max[2]) / 2;
  const paved = boxes.some((o) => o !== b && !/^KG2_Road|Kanstin|Gang_Paving|Spanduk|Tree|Cable/.test(o.name) && o.max[1] > -0.03 && o.max[1] < 0.1 && o.min[1] < 0 && x > o.min[0] && x < o.max[0] && z > o.min[2] && z < o.max[2]);
  if (!paved) for (const n of [b.name, `KG_TreeCrownMain_${m[1]}`]) if (bb(n)) shifts[n] = [0, GROUND, 0];
}

// ---------------------------------------------------------------- 2. Pondasi bangunan yang melayang
const plinths = [];
for (const b of boxes) {
  const house = /^KG_(HouseSouth|HouseSouthMid)_\d+_Body$|^KG_RukoSouth[EW]_Body_\d$|^KG_P5_PosRonda_Base$/.test(b.name);
  const tower = /^KG_(?!SideBuilding).*_Tower$/.test(b.name);
  if ((!house && !tower) || Math.abs(b.min[1]) > 0.001) continue;
  const e = tower ? 0.1 : 0.05;
  const top = tower ? 0.35 : b.name.includes('PosRonda') ? 0.04 : 0.12;
  plinths.push([r2(b.min[0] - e), r2(b.max[0] + e), top, r2(b.min[2] - e), r2(b.max[2] + e)]);
}

// ---------------------------------------------------------------- 3. Jendela & pintu di dinding polos
// Format: [x, y, z, rot (0:+z 1:+x 2:-z 3:-x), jenis (0 jendela, 1 pintu belakang)]
const windows = [];
const solidsTall = boxes.filter((b) => !/^KG2_(Road|Ground|RL_Kos|RL_West|P5_Cable|StreetBulb|Gang|Far|RL_Kanstin|Kali)/.test(b.name) && !/Cable/.test(b.name));
function wall(body, x, y, z, rot, kind) {
  const [w, h] = kind ? [0.98, 2.16] : [1.06, 1.16];
  const out = 0.3;
  const hx = rot % 2 ? 0 : w / 2, hz = rot % 2 ? w / 2 : 0;
  const n = [[0, 1], [1, 0], [0, -1], [-1, 0]][rot];
  const min = [x - hx + Math.min(0, n[0] * out), y - h / 2, z - hz + Math.min(0, n[1] * out)];
  const max = [x + hx + Math.max(0, n[0] * out), y + h / 2, z + hz + Math.max(0, n[1] * out)];
  const hit = solidsTall.some((o) => o.name !== body.name && [0, 1, 2].every((k) => o.max[k] > min[k] + 0.01 && o.min[k] < max[k] - 0.01));
  if (!hit) windows.push([r2(x), r2(y), r2(z), rot, kind]);
}
for (const b of boxes) {
  const house = /^KG_House(South|SouthMid|Row1|Row2)_\d+_Body$/.test(b.name);
  const ruko = /^KG_Ruko(SouthE|SouthW|East\d|West\d)_Body_\d$/.test(b.name);
  if (!house && !ruko) continue;
  const south = /South/.test(b.name);
  const cz = (b.min[2] + b.max[2]) / 2, cx = (b.min[0] + b.max[0]) / 2;
  const floors = Math.max(1, Math.round(b.max[1] / (house ? 2.85 : 3.1)));
  const fh = b.max[1] / floors;
  for (let f = 0; f < floors; f++) {
    const y = f * fh + (house ? 1.5 : 1.62);
    for (const dz of house ? [-1.2, 1.2] : [-1.8, 0.2, 2.2]) {
      wall(b, b.min[0], y, cz + dz, 3, 0);
      wall(b, b.max[0], y, cz + dz, 1, 0);
    }
    const back = south ? b.max[2] : b.min[2], rot = south ? 0 : 2;
    if (f === 0) { wall(b, cx - 1.1, 1.14, back, rot, 1); wall(b, cx + 0.85, y, back, rot, 0); }
    else for (const dx of [-1.1, 0.85]) wall(b, cx + dx, y, back, rot, 0);
  }
}

for (const b of boxes) {
  if (!/^KG_SideBuilding[EW]\d_Tower$/.test(b.name)) continue;
  for (let y = 1.75; y < b.max[1] - 1; y += 3.2) for (let z = b.min[2] + 1.6; z < b.max[2] - 1; z += 2.9) {
    wall(b, b.min[0], y, z, 3, 0);
    wall(b, b.max[0], y, z, 1, 0);
  }
}

// ---------------------------------------------------------------- 4. Prop warga
/** Ukuran [lebar, tinggi, tebal] per jenis: harus sama dengan `DRESSING_KINDS` di kampungDressing.ts. */
const SIZE = { fence: [2.4, 0.95, 0.12], pots: [0.95, 0.75, 0.36], jemuran: [2.4, 1.75, 0.5], coop: [1, 0.8, 1], gentong: [0.6, 0.8, 0.6], bricks: [1, 0.5, 0.55], bale: [1.8, 0.5, 0.9], bush: [1.1, 0.75, 0.9], pole: [0.12, 4.8, 0.12] };
const props = [];
// Pohon yang sudah digeser ikut dihitung sebagai penghalang (raster memakai posisi GLB tanpa pohon jalan).
const placed = ROAD_TREES.map((i) => {
  const t = bb(`KG_TreeTrunk_${i}`), s = shifts[t.name];
  return [(t.min[0] + t.max[0]) / 2 + s[0], (t.min[2] + t.max[2]) / 2 + s[2], 0.6, 0.6];
});
function put(kind, x, z, rot, gap = 0.12) {
  const [w, , d] = SIZE[kind];
  const hx = (rot % 2 ? d : w) / 2, hz = (rot % 2 ? w : d) / 2;
  if (inKeepOut(x, z, Math.max(hx, hz)) || nearSpot(x, z, 1.4 + Math.max(hx, hz))) return false;
  for (let a = x - hx - gap; a <= x + hx + gap; a += 0.08) for (let b = z - hz - gap; b <= z + hz + gap; b += 0.08) if (at(low, a, b) || inDoorLane(a, b, 0.7, 6)) return false;
  if (placed.some((p) => Math.abs(p[0] - x) < p[2] + hx + 0.1 && Math.abs(p[1] - z) < p[3] + hz + 0.1)) return false;
  placed.push([x, z, hx, hz]);
  props.push([kind, r2(x), r2(z), rot]);
  return true;
}
const R = rng(404);
const houses = boxes.filter((b) => /^KG_House(South|SouthMid|Row1|Row2)_\d+_Body$/.test(b.name));
houses.forEach((b, i) => {
  const south = b.name.includes('South');
  const dir = south ? -1 : 1, front = south ? b.min[2] : b.max[2], back = south ? b.max[2] : b.min[2];
  const cx = (b.min[0] + b.max[0]) / 2, cz = (b.min[2] + b.max[2]) / 2, rot = south ? 2 : 0;
  put('pots', cx + (i % 2 ? 2.45 : -2.45), front + dir * 0.42, rot, 0.03);
  if (i % 3 !== 1) for (const s of [-1, 1]) put('fence', cx + s * 2.15, front + dir * 2.45, rot);
  else put('bush', cx + (R() < 0.5 ? -2 : 2), front + dir * 1.7, rot);
  const side = b.max[0] + 1.25;
  const pick = ['jemuran', 'coop', 'bricks', 'bale', 'gentong'][i % 5];
  if (!put(pick, side, cz + (R() - 0.5) * 1.6, 1, 0.1)) put(pick, cx + 0.4, back - dir * 1.5, rot);
  if (i % 2 === 0) put('jemuran', cx - 0.6, back - dir * 2.4, rot);
  if (i % 4 === 0) put('gentong', cx + 2.4, back - dir * 0.6, rot, 0.05);
});
/** Umbul merah-putih melintang Jl. Kampung 2: dua tiang bambu di bahu jalan + tali bendera di atas 4 m. */
const bunting = [];
for (const x of [-56, -44, -25, -5.5, 5.8, 24.2, 47.5, 61]) {
  let a = null, b = null;
  for (let o = 0; o <= 2.5 && !(a && b); o += 0.25) {
    a = b = null;
    for (const zz of [-15.0, -14.7, -14.4]) if (!a && at(dist, x + o, zz) > 0.25) a = zz;
    for (const zz of [-20.0, -20.3, -20.6]) if (!b && at(dist, x + o, zz) > 0.25) b = zz;
    if (a && b && put('pole', x + o, a, 0)) {
      if (put('pole', x + o, b, 0)) { bunting.push([r2(x + o), a, b]); break; }
      props.pop();
      placed.pop();
    }
    a = b = null;
  }
}
/** Batu pijakan dari pintu rumah selatan ke halaman (datar, bukan penghalang). */
const stones = [];
for (const d of doors.filter((q) => q.dir === -1)) for (let k = 0; k < 4; k++) {
  const x = d.x + (k % 2 ? 0.14 : -0.12), z = d.z - 0.55 - k * 0.62;
  if (at(dist, x, z) > 0.3 && !inKeepOut(x, z)) stones.push([r2(x), r2(z)]);
}

// ---------------------------------------------------------------- 5. Rumput
const G = rng(2026);
const noise = (x, z) => 0.5 + 0.25 * (Math.sin(x * 0.55 + 1.3 * Math.sin(z * 0.31)) + Math.sin(z * 0.62 + 1.7 * Math.sin(x * 0.27)));
const blockedByProp = (x, z) => placed.some((p) => Math.abs(p[0] - x) < p[2] + 0.12 && Math.abs(p[1] - z) < p[3] + 0.12);
const treeAt = ROAD_TREES.map((i) => { const t = bb(`KG_TreeTrunk_${i}`), s = shifts[t.name]; return [(t.min[0] + t.max[0]) / 2 + s[0], (t.min[2] + t.max[2]) / 2 + s[2]]; });
const tufts = [], flowers = [];
for (let n = 0; n < 90000 && tufts.length < 7200; n++) {
  const x = -131 + G() * 262, z = -45 + G() * 84;
  const u = G(), size = G();
  const d = at(dist, x, z);
  if (d < 0.2 || nearSpot(x, z, 0.9) || inKeepOut(x, z) || inDoorLane(x, z, 0.55, 2.8) || blockedByProp(x, z)) continue;
  if (treeAt.some((t) => Math.hypot(t[0] - x, t[1] - z) < 0.65)) continue;
  const core = Math.abs(x) < 66 && z > -32 && z < 36;
  const keep = (d < 0.7 ? 0.95 : 0.12 + 0.75 * noise(x, z) ** 2) * (core ? 1 : 0.42);
  if (u > keep) continue;
  tufts.push([r2(x), r2(z), r2(0.6 + size * 0.6)]);
  if (size > 0.9) flowers.push([r2(x + 0.12), r2(z + 0.05), Math.floor(G() * 3)]);
}

const flat = (rows, per) => {
  const lines = [];
  for (let i = 0; i < rows.length; i += per) lines.push('  ' + rows.slice(i, i + per).map((r) => r.join(',')).join(', ') + ',');
  return `[\n${lines.join('\n')}\n]`;
};
const out = `// DIHASILKAN OTOMATIS oleh assets/sets/build_kampung_dressing.mjs. Jangan diedit manual.
/* eslint-disable */
export const NODE_SHIFTS: Record<string, readonly [number, number, number]> = {
${Object.entries(shifts).map(([k, v]) => `  '${k}': [${v.join(', ')}],`).join('\n')}
};
/** x0, x1, atas, z0, z1 */
export const PLINTHS: readonly number[] = ${flat(plinths, 4)};
/** x, y, z, rot, jenis */
export const WALL_OPENINGS: readonly number[] = ${flat(windows, 6)};
/** jenis, x, z, rot */
export const PROPS: readonly (readonly [string, number, number, number])[] = [
${props.map((p) => `  ['${p[0]}', ${p.slice(1).join(', ')}],`).join('\n')}
];
/** x, zSelatan, zUtara */
export const BUNTING: readonly number[] = ${flat(bunting, 4)};
/** x, z */
export const STONES: readonly number[] = ${flat(stones, 10)};
/** x, z, skala */
export const TUFTS: readonly number[] = ${flat(tufts, 10)};
/** x, z, warna */
export const FLOWERS: readonly number[] = ${flat(flowers, 10)};
`;
writeFileSync(join(ROOT, 'engine/sets/kampungDressing.data.ts'), out, 'utf8');
const count = {};
for (const p of props) count[p[0]] = (count[p[0]] ?? 0) + 1;
console.log({ shifts: Object.keys(shifts).length, plinths: plinths.length, windows: windows.length, bunting: bunting.length, stones: stones.length, tufts: tufts.length, flowers: flowers.length, ...count });
