import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BUNTING_TOP_Y, OPENING_SIZE, type DressingKind } from './kampungDressing';

/** Geometri dressing `<KampungSet />`: tiap jenis prop digabung jadi satu mesh berwarna verteks (1 draw call per jenis). */

type V3 = [number, number, number];
const C = {
  bamboo: '#c79a52',
  bambooDark: '#9c7236',
  wood: '#8a5630',
  woodDark: '#5d3a22',
  clay: '#b9603a',
  clayDark: '#8f4628',
  leaf: '#4f9a34',
  leafLight: '#79bb45',
  brick: '#b5532f',
  mat: '#d9c184',
  rope: '#e6dcc3',
  red: '#cf3a34',
  white: '#ded9cc',
  pink: '#dd5f8d',
  blue: '#4584c4',
  yellow: '#e2b13c',
  teal: '#3b9a8c',
};

function paint(g: THREE.BufferGeometry, hex: string): THREE.BufferGeometry {
  const out = g.index ? g.toNonIndexed() : g;
  if (out !== g) g.dispose();
  out.deleteAttribute('uv');
  const col = new THREE.Color(hex);
  const n = out.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) col.toArray(arr, i * 3);
  out.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return out;
}

const box = (hex: string, size: V3, at: V3, rotZ = 0) =>
  paint(new THREE.BoxGeometry(...size).rotateZ(rotZ).translate(...at), hex);
const cyl = (hex: string, r0: number, r1: number, h: number, at: V3, seg = 10) =>
  paint(new THREE.CylinderGeometry(r0, r1, h, seg).translate(...at), hex);
const puff = (hex: string, r: V3, at: V3) =>
  paint(new THREE.IcosahedronGeometry(1, 2).scale(...r).translate(...at), hex);

/** Batang tipis antara dua titik (tali, bilah anyaman). */
function rod(hex: string, a: V3, b: V3, r: number, seg = 5) {
  const va = new THREE.Vector3(...a);
  const d = new THREE.Vector3(...b).sub(va);
  const g = new THREE.CylinderGeometry(r, r, d.length(), seg);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
  return paint(g.translate(va.x + d.x / 2, va.y + d.y / 2, va.z + d.z / 2), hex);
}

function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const out = mergeGeometries(parts);
  for (const p of parts) p.dispose();
  if (!out) throw new Error('kampungDressingGeo: gagal menggabung geometri');
  return out;
}

const BUILDERS: Record<DressingKind, () => THREE.BufferGeometry[]> = {
  // Pagar bambu: bilah tegak ujung tak rata + dua palang.
  fence: () => [
    ...Array.from({ length: 12 }, (_, i) => {
      const h = 0.84 + 0.1 * ((i * 7) % 3) / 2;
      return cyl(i % 3 ? C.bamboo : C.bambooDark, 0.036, 0.04, h, [-1.12 + i * 0.2036, h / 2, 0.015], 7);
    }),
    box(C.bambooDark, [2.38, 0.05, 0.03], [0, 0.28, -0.035]),
    box(C.bambooDark, [2.38, 0.05, 0.03], [0, 0.66, -0.035]),
  ],
  pots: () =>
    [-0.31, 0, 0.31].flatMap((x, i) => {
      const s = [1, 0.82, 0.94][i];
      return [
        cyl(C.clay, 0.13 * s, 0.09 * s, 0.24 * s, [x, 0.12 * s, 0], 12),
        cyl(C.clayDark, 0.145 * s, 0.145 * s, 0.045 * s, [x, 0.235 * s, 0], 12),
        puff(i === 1 ? C.leafLight : C.leaf, [0.15 * s, 0.19 * s, 0.15 * s], [x, 0.42 * s, 0]),
        ...(i === 1
          ? []
          : [[-0.07, 0.52, 0.09], [0.08, 0.47, 0.1], [0.01, 0.6, 0.04]].map(([a, b, c]) =>
              puff(i ? C.yellow : C.pink, [0.034, 0.034, 0.034], [x + a * s, b * s, c * s]),
            )),
      ];
    }),
  jemuran: () => [
    ...[-1.12, 1.12].flatMap((x) => [
      cyl(C.bamboo, 0.03, 0.035, 1.72, [x, 0.86, 0], 7),
      rod(C.bambooDark, [x, 1.0, 0], [x, 0.02, 0.2], 0.022),
      rod(C.bambooDark, [x, 1.0, 0], [x, 0.02, -0.2], 0.022),
    ]),
    rod(C.rope, [-1.12, 1.62, 0], [1.12, 1.62, 0], 0.009),
    // Kaus, sarung, handuk: papan tipis berpotongan jelas
    box(C.blue, [0.36, 0.52, 0.02], [-0.78, 1.36, 0]),
    box(C.blue, [0.56, 0.17, 0.02], [-0.78, 1.53, 0]),
    box(C.red, [0.5, 0.78, 0.02], [-0.18, 1.23, 0]),
    box(C.yellow, [0.5, 0.1, 0.024], [-0.18, 1.0, 0]),
    box(C.white, [0.34, 0.46, 0.02], [0.36, 1.39, 0]),
    box(C.white, [0.52, 0.16, 0.02], [0.36, 1.54, 0]),
    box(C.teal, [0.3, 0.6, 0.02], [0.84, 1.32, 0]),
  ],
  // Kurungan ayam bambu berbentuk kubah
  coop: () => {
    const parts: THREE.BufferGeometry[] = [];
    const R = 0.47;
    const p = (a: number, t: number): V3 => [Math.cos(a) * Math.cos(t) * R, Math.sin(t) * 0.7, Math.sin(a) * Math.cos(t) * R];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      for (let k = 0; k < 4; k++) parts.push(rod(C.bamboo, p(a, (k / 4) * 1.4), p(a, ((k + 1) / 4) * 1.4), 0.013, 4));
    }
    for (const t of [0.03, 0.45, 0.9, 1.3]) {
      const g = new THREE.TorusGeometry(Math.cos(t) * R, 0.018, 5, 22).rotateX(Math.PI / 2).translate(0, Math.sin(t) * 0.7, 0);
      parts.push(paint(g, C.bambooDark));
    }
    return parts;
  },
  // Gentong air (padasan) + gayung
  gentong: () => {
    const prof = [[0.15, 0], [0.24, 0.12], [0.285, 0.32], [0.25, 0.52], [0.17, 0.62], [0.2, 0.68], [0.17, 0.68], [0.14, 0.62]];
    return [
      paint(new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 18), C.clay),
      cyl(C.woodDark, 0.19, 0.19, 0.03, [0, 0.69, 0], 16),
      cyl(C.teal, 0.06, 0.05, 0.08, [0.04, 0.745, 0], 10),
    ];
  },
  bricks: () => {
    const parts: THREE.BufferGeometry[] = [];
    for (let r = 0; r < 4; r++) {
      for (let i = 0; i < 4 - (r === 3 ? 2 : 0); i++) {
        for (const z of [-0.13, 0.13]) parts.push(box((i + r) % 3 ? C.brick : C.clayDark, [0.215, 0.1, 0.23], [-0.36 + i * 0.235 + (r % 2) * 0.03, 0.055 + r * 0.112, z]));
      }
    }
    return parts;
  },
  // Bale-bale bambu dengan tikar
  bale: () => [
    ...[-0.82, 0.82].flatMap((x) => [-0.38, 0.38].map((z) => cyl(C.bambooDark, 0.04, 0.045, 0.4, [x, 0.2, z], 7))),
    box(C.bambooDark, [1.76, 0.06, 0.05], [0, 0.36, 0.4]),
    box(C.bambooDark, [1.76, 0.06, 0.05], [0, 0.36, -0.4]),
    ...Array.from({ length: 11 }, (_, i) => box(i % 2 ? C.bamboo : '#d3aa62', [0.145, 0.04, 0.86], [-0.8 + i * 0.16, 0.41, 0])),
    box(C.mat, [1.1, 0.015, 0.66], [-0.1, 0.44, 0]),
  ],
  bush: () => [
    puff(C.leaf, [0.34, 0.33, 0.34], [-0.2, 0.31, 0]),
    puff(C.leaf, [0.29, 0.27, 0.29], [0.24, 0.26, 0.08]),
    puff(C.leafLight, [0.26, 0.25, 0.26], [0.03, 0.46, -0.03]),
    ...[[-0.34, 0.5, 0.2], [-0.12, 0.62, 0.14], [0.12, 0.6, 0.18], [0.36, 0.42, 0.24], [-0.24, 0.3, 0.33], [0.14, 0.34, 0.33], [0.3, 0.46, -0.12]].map((p) =>
      puff(C.pink, [0.05, 0.05, 0.05], p as V3),
    ),
  ],
  pole: () => [
    cyl(C.bamboo, 0.035, 0.05, 4.76, [0, 2.38, 0], 8),
    ...[0.9, 1.8, 2.7, 3.6].map((y) => cyl(C.bambooDark, 0.052, 0.052, 0.03, [0, y, 0], 8)),
  ],
};

export function buildDressingGeometry(kind: DressingKind): THREE.BufferGeometry {
  return merge(BUILDERS[kind]());
}

/** Kusen jendela + palang + ambang, menghadap +Z, dinding di z = 0. */
export function buildWindowFrame(): THREE.BufferGeometry {
  const [w, h] = OPENING_SIZE.window;
  const t = 0.09;
  return merge([
    box(C.wood, [t, h - 0.06, 0.07], [-w / 2 + 0.08, 0.03, 0.035]),
    box(C.wood, [t, h - 0.06, 0.07], [w / 2 - 0.08, 0.03, 0.035]),
    box(C.wood, [w - 0.07, t, 0.07], [0, h / 2 - t / 2, 0.035]),
    box(C.wood, [w - 0.07, t, 0.07], [0, -h / 2 + 0.105, 0.035]),
    box(C.wood, [0.045, h - 0.12, 0.05], [0, 0.03, 0.03]),
    box(C.wood, [w - 0.2, 0.045, 0.05], [0, 0.14, 0.03]),
    box('#cfc6b4', [w, 0.06, 0.12], [0, -h / 2 + 0.03, 0.06]),
  ]);
}

export function buildBackDoor(): THREE.BufferGeometry {
  const [w, h] = OPENING_SIZE.door;
  return merge([
    box(C.woodDark, [w, h, 0.05], [0, 0, 0.025]),
    box(C.wood, [w - 0.16, h - 0.1, 0.03], [0, -0.03, 0.055]),
    ...[-0.55, 0, 0.55].map((y) => box(C.woodDark, [w - 0.16, 0.035, 0.012], [0, y, 0.074])),
    cyl('#d8b24a', 0.03, 0.03, 0.03, [w / 2 - 0.17, -0.05, 0.095], 8),
  ]);
}

/** Tali bendera segitiga merah-putih melengkung (panjang searah Z, puncak tali di y = 0). */
export function buildBunting(length: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const sag = (t: number) => -0.55 * 4 * t * (1 - t);
  const n = 14;
  for (let i = 0; i < n; i++) {
    const a = i / n;
    const b = (i + 1) / n;
    parts.push(rod(C.rope, [0, sag(a), (a - 0.5) * length], [0, sag(b), (b - 0.5) * length], 0.01, 4));
    const m = (a + b) / 2;
    const s = new THREE.Shape([new THREE.Vector2(-0.12, 0), new THREE.Vector2(0.12, 0), new THREE.Vector2(0, -0.27)]);
    parts.push(paint(new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false }).rotateY(Math.PI / 2).translate(-0.006, sag(m), (m - 0.5) * length), i % 2 ? C.white : C.red));
  }
  return merge(parts);
}
export const buntingLowestY = (length: number) => {
  const g = buildBunting(length);
  g.computeBoundingBox();
  const y = BUNTING_TOP_Y + g.boundingBox!.min.y;
  g.dispose();
  return y;
};

/** Rumpun rumput 7 helai melengkung; normal ke atas supaya menyatu dengan shading halaman. */
export function buildTuft(): THREE.BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  const base = new THREE.Color('#3f7d1c');
  const mid = new THREE.Color('#5c9c26');
  const tip = new THREE.Color('#93c843');
  const push = (v: THREE.Vector3, c: THREE.Color) => {
    pos.push(v.x, v.y, v.z);
    col.push(c.r, c.g, c.b);
  };
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + (i % 2) * 0.35;
    const h = 0.17 + 0.13 * ((i * 5) % 7) / 6;
    const lean = i === 0 ? 0.02 : 0.07 + 0.05 * (i % 3);
    const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    const side = new THREE.Vector3(-dir.z, 0, dir.x);
    const root = dir.clone().multiplyScalar(0.035);
    const m = root.clone().addScaledVector(dir, lean * 0.35).setY(h * 0.6);
    const t = root.clone().addScaledVector(dir, lean * 1.25).setY(h);
    const [a0, a1] = [root.clone().addScaledVector(side, -0.02), root.clone().addScaledVector(side, 0.02)];
    const [b0, b1] = [m.clone().addScaledVector(side, -0.015), m.clone().addScaledVector(side, 0.015)];
    for (const tri of [[a0, a1, b1], [a0, b1, b0], [b0, b1, t]]) {
      const shade = (v: THREE.Vector3) => (v === t ? tip : v === b0 || v === b1 ? mid : base);
      for (const v of tri) push(v, shade(v));
      for (const v of [...tri].reverse()) push(v, shade(v)); // sisi belakang tanpa membalik normal
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  return g;
}

/** Cincin bukit bergelombang lembut di horizon; lebih tinggi di utara (z negatif) pengganti gunung kerucut. */
export function buildHills(radius: number, low: number, high: number, seed: number, foot: string, ridge: string): THREE.BufferGeometry {
  const N = 220;
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const cf = new THREE.Color(foot);
  const cr = new THREE.Color(ridge);
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const north = Math.max(0, -Math.sin(a)) ** 1.5;
    const wave = 0.5 + 0.5 * (0.5 * Math.sin(a * 5 + seed) + 0.32 * Math.sin(a * 11 + seed * 2.3) + 0.18 * Math.sin(a * 23 + seed * 1.7));
    const h = low * (0.55 + 0.6 * wave) + high * north * (0.35 + 0.65 * wave);
    for (const [y, c] of [[-2, cf], [h, cr]] as const) {
      pos.push(Math.cos(a) * radius, y, Math.sin(a) * radius);
      col.push(c.r, c.g, c.b);
    }
    if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}
