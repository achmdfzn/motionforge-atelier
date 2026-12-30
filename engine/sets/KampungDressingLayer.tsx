import React, { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { NOINK } from '../post/layers';
import { twoTone } from '../stage/shade';
import { CLOUD_GOLD, cloudTexture, type CloudPalette } from '../textures/paint';
import { shouldHideGlbNode, type TimeOfDayMode } from './GlbSet';
import {
  BUNTING_TOP_Y,
  KAMPUNG_BUNTING,
  KAMPUNG_DRESSING_PROPS,
  KAMPUNG_GRASS_Y,
  KAMPUNG_PLINTHS,
  KAMPUNG_WALL_OPENINGS,
  kampungGrassY,
  visibleDressingIndices,
  type DressingKind,
} from './kampungDressing';
import { FLOWERS, STONES, TUFTS } from './kampungDressing.data';
import {
  buildBackDoor,
  buildBunting,
  buildDressingGeometry,
  buildHills,
  buildTuft,
  buildWindowFrame,
} from './kampungDressingGeo';

/** Lebih redup dari `CLOUD_DAY`: grade `noon` mengangkat highlight, jadi mahkota krem & perut lavender tetap terbaca. */
const CLOUD_NOON: CloudPalette = { lit: '#e9e5da', mid: '#c3cbe6', shade: '#93a2d6' };
const CLOUD_NIGHT: CloudPalette = { lit: '#4a5b92', mid: '#374678', shade: '#27325c' };
const HILLS: Record<TimeOfDayMode, [string, string, string, string]> = {
  // [kaki belakang, punggung belakang, kaki depan, punggung depan]
  day: ['#a9cfe0', '#7fb0c4', '#9cc79a', '#5f9c72'],
  golden: ['#e9a58c', '#b0748f', '#c98380', '#7d5580'],
  night: ['#1b2550', '#1a2450', '#141c40', '#121937'],
};

/** [azimut derajat (0 = +X, 90 = selatan/+Z), elevasi derajat, lebar m, seed] pada kubah radius 330 m. */
const CLOUDS: readonly (readonly [number, number, number, number])[] = [
  [8, 13, 120, 1], [34, 21, 95, 2], [58, 11, 135, 3], [84, 18, 110, 4], [109, 10, 125, 5], [134, 22, 90, 1],
  [158, 13, 130, 2], [184, 17, 120, 3], [207, 11, 105, 4], [231, 24, 115, 5], [256, 18, 130, 1], [281, 27, 100, 2],
  [304, 19, 125, 3], [330, 25, 95, 4], [351, 24, 80, 5],
];

const hash = (i: number) => ((Math.imul(i + 1, 2654435761) >>> 0) % 1000) / 1000;

/** Bangun seluruh dressing sebagai satu grup imperatif (InstancedMesh per jenis) + fungsi pelepas VRAM. */
export function buildDressing(time: TimeOfDayMode, hideNames?: readonly string[]) {
  const root = new THREE.Group();
  root.name = 'KG_Polish_Root';
  const sky = new THREE.Group();
  root.add(sky);
  const trash: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(x: T): T => {
    trash.push(x);
    return x;
  };
  const visible = (name: string) => !shouldHideGlbNode(name, hideNames);
  const painted = keep(twoTone(new THREE.MeshLambertMaterial({ vertexColors: true })));

  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const at = (x: number, y: number, z: number, yaw = 0, s: number | [number, number, number] = 1) =>
    m.compose(
      new THREE.Vector3(x, y, z),
      q.setFromAxisAngle(up, yaw),
      typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s),
    );
  const instanced = (
    name: string,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    count: number,
    place: (i: number, mesh: THREE.InstancedMesh) => void,
    shadow: { cast?: boolean; receive?: boolean; ink?: boolean } = {},
  ) => {
    const mesh = keep(new THREE.InstancedMesh(keep(geo), mat, count));
    mesh.name = name;
    for (let i = 0; i < count; i++) place(i, mesh);
    mesh.instanceMatrix.needsUpdate = true;
    mesh.castShadow = shadow.cast ?? true;
    mesh.receiveShadow = shadow.receive ?? true;
    if (shadow.ink === false) mesh.layers.set(NOINK);
    root.add(mesh);
    return mesh;
  };

  // Awan cumulus 3-nada mengelilingi langit (di luar kabut, tanpa tulis depth)
  if (visible('KG_Polish_Sky')) {
    const pal = time === 'day' ? CLOUD_NOON : time === 'golden' ? CLOUD_GOLD : CLOUD_NIGHT;
    const plane = keep(new THREE.PlaneGeometry(1, 0.5));
    const mats = new Map<number, THREE.MeshBasicMaterial>();
    for (const [az, el, w, seed] of CLOUDS) {
      let mat = mats.get(seed);
      if (!mat) {
        mat = keep(
          new THREE.MeshBasicMaterial({
            map: cloudTexture(seed, pal),
            transparent: true,
            opacity: time === 'night' ? 0.5 : 0.96,
            depthWrite: false,
            fog: false,
          }),
        );
        mats.set(seed, mat);
      }
      const a = (az * Math.PI) / 180;
      const e = (el * Math.PI) / 180;
      const mesh = new THREE.Mesh(plane, mat);
      mesh.name = 'KG_Polish_Sky';
      mesh.position.set(Math.cos(a) * Math.cos(e) * 330, Math.sin(e) * 330, Math.sin(a) * Math.cos(e) * 330);
      mesh.rotation.y = -Math.PI / 2 - a; // tegak lurus tanah supaya dasar awan selalu mendatar
      mesh.scale.setScalar(w);
      mesh.layers.set(NOINK);
      sky.add(mesh);
    }
  }

  if (visible('KG_Polish_Hills')) {
    const [f0, r0, f1, r1] = HILLS[time];
    const mat = keep(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    for (const g of [buildHills(300, 15, 44, 1.1, f0, r0), buildHills(262, 9, 20, 4.2, f1, r1)]) {
      const mesh = new THREE.Mesh(keep(g), mat);
      mesh.name = 'KG_Polish_Hills';
      mesh.layers.set(NOINK);
      root.add(mesh);
    }
  }

  // Rumpun rumput + bunga liar: memecah hamparan halaman polos
  if (visible('KG_Polish_Grass')) {
    const col = new THREE.Color();
    instanced('KG_Polish_Grass', buildTuft(), painted, TUFTS.length / 3, (i, mesh) => {
      const s = TUFTS[i * 3 + 2];
      mesh.setMatrixAt(i, at(TUFTS[i * 3], kampungGrassY(TUFTS[i * 3], TUFTS[i * 3 + 1]) - 0.01, TUFTS[i * 3 + 1], hash(i) * 6.28, s));
      const k = 0.86 + hash(i + 7) * 0.26;
      mesh.setColorAt(i, col.setRGB(k, k, k * 0.95));
    }, { cast: false, ink: false });
    const petals = [new THREE.Color('#e6e0cf'), new THREE.Color('#e3b63f'), new THREE.Color('#d9648f')];
    const flat = keep(twoTone(new THREE.MeshLambertMaterial({ color: '#ffffff' })));
    instanced('KG_Polish_Grass', new THREE.IcosahedronGeometry(0.036, 1), flat, FLOWERS.length / 3, (i, mesh) => {
      mesh.setMatrixAt(i, at(FLOWERS[i * 3], kampungGrassY(FLOWERS[i * 3], FLOWERS[i * 3 + 1]) + 0.25, FLOWERS[i * 3 + 1], 0, [1, 0.7, 1]));
      mesh.setColorAt(i, petals[FLOWERS[i * 3 + 2]]);
    }, { cast: false, ink: false });
  }

  if (visible('KG_Polish_Stones')) {
    const mat = keep(twoTone(new THREE.MeshLambertMaterial({ color: '#a49c92' })));
    instanced('KG_Polish_Stones', new THREE.CylinderGeometry(0.24, 0.27, 0.05, 9), mat, STONES.length / 2, (i, mesh) =>
      mesh.setMatrixAt(i, at(STONES[i * 2], KAMPUNG_GRASS_Y + 0.02, STONES[i * 2 + 1], hash(i) * 3, [1.15, 1, 0.85])),
    { cast: false });
  }

  // Pondasi beton di bawah bangunan yang alasnya 6 cm di atas rumput
  const plinths = visibleDressingIndices('plinth', hideNames).map((i) => KAMPUNG_PLINTHS[i]);
  if (plinths.length) {
    const mat = keep(twoTone(new THREE.MeshLambertMaterial({ color: '#a8a49c' })));
    instanced('KG_Polish_Plinth', new THREE.BoxGeometry(1, 1, 1), mat, plinths.length, (i, mesh) => {
      const { min, max } = plinths[i];
      mesh.setMatrixAt(i, at((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2, 0, [max[0] - min[0], max[1] - min[1], max[2] - min[2]]));
    }, { cast: false });
  }

  const props = visibleDressingIndices('prop', hideNames).map((i) => KAMPUNG_DRESSING_PROPS[i]);
  if (props.length) {
    const kinds = [...new Set(props.map((p) => p.kind))] as DressingKind[];
    for (const kind of kinds) {
      const list = props.filter((p) => p.kind === kind);
      instanced(`KG_Polish_Props_${kind}`, buildDressingGeometry(kind), painted, list.length, (i, mesh) =>
        mesh.setMatrixAt(i, at(list[i].x, KAMPUNG_GRASS_Y, list[i].z, (list[i].rot * Math.PI) / 2)),
      );
    }
  }

  // Jendela samping/belakang + pintu belakang: menghidupkan dinding rumah & ruko yang polos
  const shownWalls = new Set(visibleDressingIndices('wall', hideNames).map((i) => KAMPUNG_WALL_OPENINGS[i]));
  if (shownWalls.size) {
    const shown = <T extends { o: (typeof KAMPUNG_WALL_OPENINGS)[number] }>(list: T[]) => list.filter((e) => shownWalls.has(e.o));
    const allWins = KAMPUNG_WALL_OPENINGS.filter((o) => !o.door);
    const wins = allWins.filter((o) => shownWalls.has(o));
    const doors = KAMPUNG_WALL_OPENINGS.filter((o) => o.door && shownWalls.has(o));
    const place = (list: typeof wins) => (i: number, mesh: THREE.InstancedMesh) =>
      mesh.setMatrixAt(i, at(list[i].x, list[i].y, list[i].z, (list[i].rot * Math.PI) / 2, [...list[i].scale, 1]));
    if (wins.length) instanced('KG_Polish_Wall_Frames', buildWindowFrame(), painted, wins.length, place(wins));
    if (doors.length) instanced('KG_Polish_Wall_Doors', buildBackDoor(), painted, doors.length, place(doors));
    const chance = time === 'night' ? 0.55 : time === 'golden' ? 0.3 : 0;
    // `n` = urutan asli sebelum `hideNames`: warna tirai & jendela menyala lain tidak berubah saat satu jendela disembunyikan.
    const lit = shown(allWins.filter((_, i) => hash(i * 3) < chance).map((o, n) => ({ o, n })));
    const dark = shown(allWins.filter((_, i) => hash(i * 3) >= chance).map((o, n) => ({ o, n })));
    const pane = () => new THREE.PlaneGeometry(0.86, 0.96).translate(0, 0.03, 0.018);
    const tint = new THREE.Color();
    const curtains = ['#4c6c86', '#7c9aa6', '#a9764f', '#5f8574'];
    const glass = keep(twoTone(new THREE.MeshLambertMaterial({ color: '#ffffff' })));
    if (dark.length) instanced('KG_Polish_Wall_Panes', pane(), glass, dark.length, (i, mesh) => {
      place(dark.map((e) => e.o))(i, mesh);
      mesh.setColorAt(i, tint.set(curtains[Math.floor(hash(dark[i].n * 5) * 4)]));
    }, { cast: false });
    if (lit.length) {
      const glow = keep(new THREE.MeshBasicMaterial({ color: '#ffffff' }));
      instanced('KG_Polish_Wall_Glow', pane(), glow, lit.length, (i, mesh) => {
        place(lit.map((e) => e.o))(i, mesh);
        mesh.setColorAt(i, tint.setRGB(0.96, 0.7 + hash(lit[i].n) * 0.1, 0.36));
      }, { cast: false, receive: false, ink: false });
    }
  }

  const buntings = visibleDressingIndices('bunting', hideNames).map((i) => KAMPUNG_BUNTING[i]);
  if (buntings.length) {
    const len = KAMPUNG_BUNTING[0].zSouth - KAMPUNG_BUNTING[0].zNorth;
    instanced('KG_Polish_Bunting', buildBunting(len), painted, buntings.length, (i, mesh) => {
      const b = buntings[i];
      mesh.setMatrixAt(i, at(b.x, BUNTING_TOP_Y, (b.zSouth + b.zNorth) / 2, 0, [1, 1, (b.zSouth - b.zNorth) / len]));
    });
  }

  return { root, sky, dispose: () => trash.forEach((t) => t.dispose()) };
}

/**
 * Dressing hidup `<KampungSet />`: awan, bukit, rumput, pondasi, jendela samping, dan prop warga. Semua matte.
 * Sembunyikan per bagian lewat `hideNames` (`KG_Polish_Sky|Hills|Grass|Stones|Plinth|Props|Wall|Bunting`).
 * Item tunggal/jenis juga bisa memakai nama AABB audit (mis. `KG_Polish_Props_pole_164`, `KG_Polish_Wall_003`).
 * Bila sebuah rumah disembunyikan (mis. `KG_HouseSouth_05`), sembunyikan juga `KG_Polish_Wall` & `KG_Polish_Plinth`.
 */
export const KampungDressing: React.FC<{ timeOfDay: TimeOfDayMode; hideNames?: readonly string[] }> = ({ timeOfDay, hideNames }) => {
  const hideKey = hideNames?.join(',') ?? '';
  const built = useMemo(() => buildDressing(timeOfDay, hideKey ? hideKey.split(',') : undefined), [timeOfDay, hideKey]);
  useEffect(() => () => built.dispose(), [built]);
  // Kubah awan selalu berpusat di kamera (sebelum PostStack prioritas 1): dasar awan mendatar dari sudut kampung mana pun.
  useFrame(({ camera }) => {
    built.root.updateWorldMatrix(true, false);
    built.root.worldToLocal(camera.getWorldPosition(built.sky.position));
  });
  return <primitive object={built.root} />;
};
