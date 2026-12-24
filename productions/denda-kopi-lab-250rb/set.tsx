import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  BoxSign3D,
  DiegeticNote3D,
  DrinkCup3D,
  KAMPUS_SPOTS,
  KardusMie3D,
  KampusSet,
  NOINK,
  Phone3D,
  useTwoToneMaterial,
  type NamedBox,
  type Prop3DBaseProps,
  type Vec3,
} from '../../engine';

/**
 * Set & Props produksi `denda-kopi-lab-250rb` (Milestone M2a — set-designer).
 * Sumber kebenaran spasial tunggal berdasarkan `SPEC.md` §3.1–§3.3 dan `public/sets/kampus.boxes.json`.
 * Menggunakan `<KampusSet lightId="noon" glowScale={0.95} />` tanpa memodifikasi `engine/` atau `public/sets/`.
 */

export const DESK_SURFACE_Y = 0.76;
export const DESK_LIP_Y = 0.8;

/** AABB resmi `KP2_LectDesk`, `KP2_LectChair`, dan tumpukan kertas GLB bawaan (`public/sets/kampus.boxes.json`). */
export const KP2_LECT_DESK_BOX: NamedBox = {
  name: 'KP2_LectDesk',
  min: [2.05, 0, -2.9],
  max: [3.45, 0.8, -2.2],
};

export const KP2_LECT_CHAIR_BOX: NamedBox = {
  name: 'KP2_LectChair',
  min: [2.5096, 0, -3.5258],
  max: [3.042, 0.98, -2.9742],
};

export const KP2_GLB_PAPER_BOX: NamedBox = {
  name: 'KP2_GLB_Paper',
  min: [2.55, 0.76, -2.75],
  max: [2.9, 0.8, -2.5],
};

/** Mesh cangkang ruang `KampusSet` yang dikecualikan saat audit jarak kasar (`tests/sets-spots.test.ts:177`). */
export const KAMPUS_ROOM_SHELL_NAMES = [
  'KP2_Floor',
  'KP2_Shell',
  'KP2_Ceiling',
  'KP2_Frames',
  'KP2_Whiteboard',
] as const;

/** Titik posisi siap pakai seluruh karakter & zona panggung `denda-kopi-lab-250rb` (`SPEC.md` §3.2). */
export const KAMPUS_SET_SPOTS = {
  /** Titik masuk Bang Utoh di Front Corridor (`SH002` awal). */
  bangUtohEntry: [0.1, 0, -0.35] as Vec3,
  /** Titik hold utama Bang Utoh (`0,60 m` di depan `KP2_LectDesk` `maxZ = -2,20`). */
  bangUtohHold: [2.55, 0, -1.6] as Vec3,
  /** Titik step-in Bang Utoh untuk taruh/ambil kardus & gelas (`0,40 m` depan meja, reach `<= 0,592 m`). */
  bangUtohStepIn: [3.0, 0, -1.8] as Vec3,
  /** Titik pose thumbnail Bang Utoh agar tidak menutupi `DrinkCup3D`/`BoxSign3D` (`SPEC.md` §6.4). */
  bangUtohThumb: [2.75, 0, -1.65] as Vec3,
  /** Titik awal Mas Arya di Back/Left Corridor (`SH002`). */
  aryaEntry: [-0.82, 0, -1.85] as Vec3,
  /** Titik hold utama Mas Arya (`0,60 m` di kiri `KP2_LectDesk` `minX = 2,05`). */
  aryaHold: [1.45, 0, -2.35] as Vec3,
  /** Titik step-in Mas Arya untuk menepuk/mengangkat `DiegeticNote3D` (`0,569 m` reach). */
  aryaStepIn: [1.72, 0, -2.15] as Vec3,
  /** Titik pengamat Mbak Rara di lorong kiri (`>= 0,45 m` X & `>= 0,93 m` Z bersih dari `KP2_Lab_PC_1`). */
  rara: [-0.7, 0, -0.25] as Vec3,
  /** Titik duduk Mpus Abu di atas meja dosen (`KAMPUS_SPOTS.catDesk` = `[2,30, 0,760, -2,55]`). */
  abu: [...KAMPUS_SPOTS.catDesk] as Vec3,
  /** Alias kanonik `catDesk` untuk kompatibilitas audit. */
  catDesk: [...KAMPUS_SPOTS.catDesk] as Vec3,
} as const;

/** Koridor jalan terpisah (`z` gap `>= 0,75 m`, jarak antar-aktor `>= 0,60 m`) — `SPEC.md` §3.2. */
export const WALK_CORRIDORS = {
  bangUtoh: {
    zRange: [-1.8, -0.35] as readonly [number, number],
    waypoints: {
      entry: [0.1, 0, -0.35] as Vec3,
      midAisle: [0.95, 0, -0.75] as Vec3,
      orbitAnchor: [1.55, 0, -1.05] as Vec3,
      hold: [2.55, 0, -1.6] as Vec3,
      stepIn: [3.0, 0, -1.8] as Vec3,
    },
    path: [
      [0.1, 0, -0.35],
      [0.95, 0, -0.75],
      [1.55, 0, -1.05],
      [2.55, 0, -1.6],
      [3.0, 0, -1.8],
    ] as readonly Vec3[],
  },
  arya: {
    zRange: [-2.55, -1.85] as readonly [number, number],
    waypoints: {
      entry: [-0.82, 0, -1.85] as Vec3,
      midLeft: [-0.2, 0, -1.95] as Vec3,
      midCenter: [0.4, 0, -2.15] as Vec3,
      boardWatch: [0.95, 0, -2.35] as Vec3,
      hold: [1.45, 0, -2.35] as Vec3,
      stepIn: [1.72, 0, -2.15] as Vec3,
    },
    path: [
      [-0.82, 0, -1.85],
      [-0.2, 0, -1.95],
      [0.4, 0, -2.15],
      [0.95, 0, -2.35],
      [1.45, 0, -2.35],
      [1.72, 0, -2.15],
    ] as readonly Vec3[],
  },
  rara: {
    xRange: [-0.85, -0.55] as readonly [number, number],
    zRange: [-0.45, 0.25] as readonly [number, number],
    anchor: [-0.7, 0, -0.25] as Vec3,
  },
  minCorridorZGap: 0.75,
  minPairwiseClearance: 0.6,
  maxDeskReach: 0.6,
} as const;

/** Posisi tumpahan kopi tipis di mulut gelas terguling (`y = 0,7615 m`, bersih dari `DiegeticNote3D` `maxX = 2,43`). */
export const COFFEE_SPILL_POS: Vec3 = [2.71, 0.7615, -2.32];
export const COFFEE_SPILL_RADIUS = 0.065;
export const COFFEE_SPILL_COLOR = '#3a2216';

export const CALCULATOR_PHONE_TEXT = '12RB + 250RB = 262RB';

/** Kontrak posisi, warna, orientasi, dan AABB seluruh 5 prop cerita di `KP2_LectDesk` (`SPEC.md` §3.3). */
export const DESK_PROPS = {
  boxSign: {
    position: [3.15, 0.87, -2.82] as Vec3,
    rotation: [0, 0, 0] as Vec3,
    width: 0.44,
    height: 0.22,
    depth: 0.04,
    title: 'DILARANG MINUM',
    subtitle: 'DENDA 250RB',
    faceColor: '#fff5f5',
    frameColor: '#d9383a',
    textColor: '#991b1b',
    aabb: {
      name: 'BoxSign3D',
      min: [2.93, 0.76, -2.84] as Vec3,
      max: [3.37, 0.98, -2.8] as Vec3,
    } satisfies NamedBox,
  },
  kardusMie: {
    position: [3.22, 0.76, -2.35] as Vec3,
    rotation: [0, 0, 0] as Vec3,
    size: [0.34, 0.253, 0.24] as Vec3,
    aabb: {
      name: 'KardusMie3D',
      min: [3.05, 0.76, -2.47] as Vec3,
      max: [3.39, 1.013, -2.23] as Vec3,
    } satisfies NamedBox,
  },
  drinkCup: {
    position: [2.8, 0.809, -2.32] as Vec3,
    uprightRotation: [0, 0, 0] as Vec3,
    tippedRotation: [0, 0, 1.45] as Vec3,
    cupColor: '#e68a2e',
    rimColor: '#f7eee2',
    liquidColor: '#2b1810',
    withStraw: true,
    uprightAabb: {
      name: 'DrinkCup3D_Upright',
      min: [2.752, 0.76, -2.367] as Vec3,
      max: [2.848, 0.926, -2.273] as Vec3,
    } satisfies NamedBox,
    tippedAabb: {
      name: 'DrinkCup3D_Tipped',
      min: [2.6865, 0.76, -2.3673] as Vec3,
      max: [2.8539, 0.8628, -2.2727] as Vec3,
    } satisfies NamedBox,
  },
  diegeticNote: {
    position: [2.26, 0.764, -2.33] as Vec3,
    flatRotation: [-Math.PI / 2, 0, 0] as Vec3,
    width: 0.34,
    height: 0.21,
    depth: 0.008,
    title: 'DENDA LAB:',
    subtitle: 'Rp250.000',
    bgColor: '#fffdf5',
    inkColor: '#21141c',
    borderColor: '#d9383a',
    aabb: {
      name: 'DiegeticNote3D',
      min: [2.09, 0.76, -2.435] as Vec3,
      max: [2.43, 0.768, -2.225] as Vec3,
    } satisfies NamedBox,
  },
  coffeeSpill: {
    position: COFFEE_SPILL_POS,
    radius: COFFEE_SPILL_RADIUS,
    color: COFFEE_SPILL_COLOR,
    aabb: {
      name: 'CoffeeSpillDisc',
      min: [COFFEE_SPILL_POS[0] - COFFEE_SPILL_RADIUS, 0.76, COFFEE_SPILL_POS[2] - COFFEE_SPILL_RADIUS] as Vec3,
      max: [COFFEE_SPILL_POS[0] + COFFEE_SPILL_RADIUS, 0.7625, COFFEE_SPILL_POS[2] + COFFEE_SPILL_RADIUS] as Vec3,
    } satisfies NamedBox,
  },
  calculatorPhone: {
    size: [0.074, 0.148, 0.009] as Vec3,
    screenText: CALCULATOR_PHONE_TEXT,
    bodyColor: '#242933',
    screenColor: '#182433',
  },
} as const;

/** Daftar AABB prop meja untuk `checkPropOverlap(..., 0.03)` pada kondisi tegak & terguling. */
export const DESK_PROP_BOXES_UPRIGHT: NamedBox[] = [
  DESK_PROPS.boxSign.aabb,
  DESK_PROPS.kardusMie.aabb,
  DESK_PROPS.drinkCup.uprightAabb,
  DESK_PROPS.diegeticNote.aabb,
];

export const DESK_PROP_BOXES_TIPPED: NamedBox[] = [
  DESK_PROPS.boxSign.aabb,
  DESK_PROPS.kardusMie.aabb,
  DESK_PROPS.drinkCup.tippedAabb,
  DESK_PROPS.diegeticNote.aabb,
];

/** Milestone frame pergantian status prop sesuai jadwal 2700f (`SPEC.md` §4.3). */
export const PROP_FRAME_EVENTS = {
  flashbackCut: 102,
  kardusSetDown: 703,
  cupPickupAndOpenBox: 826,
  cupSetDown: 1012,
  cupTipStrike: 1914,
  notePickup: 2046,
  noteSetDown: 2259,
  phonePickup: 2289,
  kardusPickup: 2319,
  noteRepickup: 2509,
  phoneLower: 2539,
} as const;

export type KardusMieMode = 'open-held' | 'closed-held' | 'closed-desk' | 'open-desk';
export type DrinkCupMode = 'concealed' | 'held' | 'upright-desk' | 'tipped-desk';
export type DiegeticNoteMode = 'held' | 'none' | 'flat-desk';
export type CalculatorPhoneMode = 'held' | 'none';

export type ResolvedDeskPropState = {
  kardusMie: KardusMieMode;
  drinkCup: DrinkCupMode;
  diegeticNote: DiegeticNoteMode;
  calculatorPhone: CalculatorPhoneMode;
  showCoffeeSpill: boolean;
};

/** Hitung status visibilitas & penempatan ke-5 prop cerita pada `frame` (`0..2699`). */
export function resolveDeskPropState(frame: number): ResolvedDeskPropState {
  const f = Math.max(0, Math.floor(frame));
  let kardusMie: KardusMieMode;
  if (f < PROP_FRAME_EVENTS.flashbackCut) {
    kardusMie = 'open-held';
  } else if (f < PROP_FRAME_EVENTS.kardusSetDown) {
    kardusMie = 'closed-held';
  } else if (f < PROP_FRAME_EVENTS.cupPickupAndOpenBox) {
    kardusMie = 'closed-desk';
  } else if (f < PROP_FRAME_EVENTS.kardusPickup) {
    kardusMie = 'open-desk';
  } else {
    kardusMie = 'open-held';
  }

  let drinkCup: DrinkCupMode;
  if (f < PROP_FRAME_EVENTS.flashbackCut) {
    drinkCup = 'tipped-desk';
  } else if (f < PROP_FRAME_EVENTS.cupPickupAndOpenBox) {
    drinkCup = 'concealed';
  } else if (f < PROP_FRAME_EVENTS.cupSetDown) {
    drinkCup = 'held';
  } else if (f < PROP_FRAME_EVENTS.cupTipStrike) {
    drinkCup = 'upright-desk';
  } else {
    drinkCup = 'tipped-desk';
  }

  let diegeticNote: DiegeticNoteMode;
  if (f < PROP_FRAME_EVENTS.flashbackCut) {
    diegeticNote = 'held';
  } else if (f < PROP_FRAME_EVENTS.notePickup) {
    diegeticNote = 'none';
  } else if (f < PROP_FRAME_EVENTS.noteSetDown) {
    diegeticNote = 'held';
  } else if (f < PROP_FRAME_EVENTS.noteRepickup) {
    diegeticNote = 'flat-desk';
  } else {
    diegeticNote = 'held';
  }

  const calculatorPhone: CalculatorPhoneMode =
    f >= PROP_FRAME_EVENTS.phonePickup && f < PROP_FRAME_EVENTS.phoneLower ? 'held' : 'none';

  return {
    kardusMie,
    drinkCup,
    diegeticNote,
    calculatorPhone,
    showCoffeeSpill: drinkCup === 'tipped-desk',
  };
}

function normalizeScale(scale?: number | Vec3): Vec3 {
  if (scale === undefined) return [1, 1, 1];
  return typeof scale === 'number' ? [scale, scale, scale] : scale;
}

/**
 * Kardus Mie Instan Terbuka 3D matte (`0.34×0.253×0.24` footprint, `useTwoToneMaterial`, nol kilap plastik).
 * Memiliki dua tutup atas terbuka bersudut + rongga dalam gelap terbenam serta strip merah khas `KardusMie3D`.
 */
export const OpenKardusMie3D: React.FC<
  Prop3DBaseProps & {
    boxColor?: string;
    stripeColor?: string;
    tapeColor?: string;
    cavityColor?: string;
    flapAngleRad?: number;
  }
> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  boxColor = '#b5844c',
  stripeColor = '#c9342c',
  tapeColor = '#d8be84',
  cavityColor = '#2e2014',
  flapAngleRad = 0.14,
}) => {
  const boxMat = useTwoToneMaterial({ color: boxColor }, [boxColor]);
  const stripeMat = useTwoToneMaterial({ color: stripeColor }, [stripeColor]);
  const tapeMat = useTwoToneMaterial({ color: tapeColor }, [tapeColor]);
  const cavityMat = useTwoToneMaterial({ color: cavityColor }, [cavityColor]);

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      {/* Alas bawah kardus (minY = 0) */}
      <mesh position={[0, 0.004, 0]} castShadow receiveShadow material={boxMat}>
        <boxGeometry args={[0.34, 0.008, 0.24]} />
      </mesh>
      {/* 4 dinding luar kotak (tinggi total badan 0.250 m) */}
      <mesh position={[0, 0.129, 0.116]} castShadow receiveShadow material={boxMat}>
        <boxGeometry args={[0.34, 0.242, 0.008]} />
      </mesh>
      <mesh position={[0, 0.129, -0.116]} castShadow receiveShadow material={boxMat}>
        <boxGeometry args={[0.34, 0.242, 0.008]} />
      </mesh>
      <mesh position={[-0.166, 0.129, 0]} castShadow receiveShadow material={boxMat}>
        <boxGeometry args={[0.008, 0.242, 0.224]} />
      </mesh>
      <mesh position={[0.166, 0.129, 0]} castShadow receiveShadow material={boxMat}>
        <boxGeometry args={[0.008, 0.242, 0.224]} />
      </mesh>

      {/* Rongga dalam gelap terbenam (lantai + pelapis dalam keempat dinding) */}
      <mesh position={[0, 0.011, 0]} receiveShadow material={cavityMat}>
        <boxGeometry args={[0.322, 0.006, 0.222]} />
      </mesh>
      <mesh position={[0, 0.128, 0.11]} receiveShadow material={cavityMat}>
        <boxGeometry args={[0.322, 0.23, 0.003]} />
      </mesh>
      <mesh position={[0, 0.128, -0.11]} receiveShadow material={cavityMat}>
        <boxGeometry args={[0.322, 0.23, 0.003]} />
      </mesh>
      <mesh position={[-0.16, 0.128, 0]} receiveShadow material={cavityMat}>
        <boxGeometry args={[0.003, 0.23, 0.218]} />
      </mesh>
      <mesh position={[0.16, 0.128, 0]} receiveShadow material={cavityMat}>
        <boxGeometry args={[0.003, 0.23, 0.218]} />
      </mesh>

      {/* Strip merek merah depan */}
      <mesh position={[0, 0.14, 0.121]} material={stripeMat}>
        <boxGeometry args={[0.3, 0.06, 0.004]} />
      </mesh>

      {/* Dua tutup atas terbuka bersudut (engsel tepi depan & belakang) */}
      <group position={[0, 0.25, -0.116]} rotation={[-flapAngleRad, 0, 0]}>
        <mesh position={[0, 0.048, 0]} castShadow receiveShadow material={boxMat}>
          <boxGeometry args={[0.336, 0.096, 0.007]} />
        </mesh>
        <mesh position={[0, 0.093, 0.0042]} material={tapeMat}>
          <boxGeometry args={[0.338, 0.016, 0.002]} />
        </mesh>
      </group>
      <group position={[0, 0.25, 0.116]} rotation={[flapAngleRad, 0, 0]}>
        <mesh position={[0, 0.048, 0]} castShadow receiveShadow material={boxMat}>
          <boxGeometry args={[0.336, 0.096, 0.007]} />
        </mesh>
        <mesh position={[0, 0.093, -0.0042]} material={tapeMat}>
          <boxGeometry args={[0.338, 0.016, 0.002]} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Aksen genangan kopi tipis matte `#3a2216` di mulut gelas terguling (`y = 0.7615 m`, radius `0.065 m`).
 */
export const CoffeeSpillDisc: React.FC<
  Prop3DBaseProps & {
    radius?: number;
    color?: string;
  }
> = ({ position = COFFEE_SPILL_POS, rotation = [0, 0, 0], scale = 1, radius = COFFEE_SPILL_RADIUS, color = COFFEE_SPILL_COLOR }) => {
  const spillMat = useTwoToneMaterial({ color }, [color]);
  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      <mesh receiveShadow material={spillMat}>
        <cylinderGeometry args={[radius * 0.88, radius, 0.002, 24]} />
      </mesh>
      <mesh position={[-radius * 0.26, 0.0002, radius * 0.18]} receiveShadow material={spillMat}>
        <cylinderGeometry args={[radius * 0.42, radius * 0.48, 0.0018, 16]} />
      </mesh>
    </group>
  );
};

function makeCalculatorScreenTexture(screenText: string): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Dasar layar gelap matte; semua kanal RGB dijaga <= 220 (luminance <= 0.72 < 0.88) agar nol bloom.
    ctx.fillStyle = '#182433';
    ctx.fillRect(0, 0, w, h);

    // Bilah status atas
    ctx.fillStyle = '#111a26';
    ctx.fillRect(0, 0, w, 40);
    ctx.fillStyle = '#5c9cb5';
    ctx.font = '700 18px system-ui, Segoe UI, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('KALKULATOR', 16, 21);

    // Panel pembacaan angka
    ctx.fillStyle = '#1f3145';
    ctx.fillRect(14, 52, w - 28, 152);
    ctx.strokeStyle = '#3a5d7d';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 52, w - 28, 152);

    const parts = screenText.split('=');
    const exprLine = parts.length > 1 ? parts[0].trim() : screenText;
    const totalLine = parts.length > 1 ? `= ${parts.slice(1).join('=').trim()}` : '';

    ctx.textAlign = 'right';
    ctx.fillStyle = '#78bdd6';
    ctx.font = '700 28px system-ui, Segoe UI, sans-serif';
    ctx.fillText(exprLine, w - 24, totalLine ? 102 : 128, w - 48);

    if (totalLine) {
      ctx.strokeStyle = '#35526d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(26, 130);
      ctx.lineTo(w - 26, 130);
      ctx.stroke();

      ctx.fillStyle = '#d9b84a';
      ctx.font = '900 40px system-ui, Segoe UI, sans-serif';
      ctx.fillText(totalLine, w - 24, 168, w - 48);
    }

    // Kisi tombol kalkulator 4x4
    const labels = [
      ['C', '÷', '×', '⌫'],
      ['7', '8', '9', '-'],
      ['4', '5', '6', '+'],
      ['1', '2', '3', '='],
    ];
    const startX = 16;
    const startY = 224;
    const gap = 8;
    const btnW = (w - startX * 2 - gap * 3) / 4;
    const btnH = 60;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 24px system-ui, Segoe UI, sans-serif';

    for (let r = 0; r < labels.length; r++) {
      for (let c = 0; c < labels[r].length; c++) {
        const lbl = labels[r][c];
        const bx = startX + c * (btnW + gap);
        const by = startY + r * (btnH + gap);
        if (lbl === '=') ctx.fillStyle = '#b8622a';
        else if (lbl === 'C') ctx.fillStyle = '#993636';
        else if (c === 3) ctx.fillStyle = '#304e6b';
        else ctx.fillStyle = '#24364a';
        ctx.fillRect(bx, by, btnW, btnH);

        ctx.fillStyle = '#cad6e2';
        ctx.fillText(lbl, bx + btnW / 2, by + btnH / 2);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Pembungkus `Phone3D` (`0.074×0.148×0.009`) berlayar `CanvasTexture` di layer `NOINK`
 * menampilkan `"12RB + 250RB = 262RB"` dengan luminansi terkunci `<= 0.88` (nol bloom, dispose bersih).
 */
export const CalculatorPhone3D: React.FC<
  Prop3DBaseProps & {
    bodyColor?: string;
    screenColor?: string;
    screenText?: string;
  }
> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  bodyColor = DESK_PROPS.calculatorPhone.bodyColor,
  screenColor = DESK_PROPS.calculatorPhone.screenColor,
  screenText = CALCULATOR_PHONE_TEXT,
}) => {
  const screenTex = useMemo(() => makeCalculatorScreenTexture(screenText), [screenText]);
  const screenMat = useMemo(() => new THREE.MeshBasicMaterial({ map: screenTex }), [screenTex]);

  useEffect(
    () => () => {
      screenMat.dispose();
      screenTex.dispose();
    },
    [screenMat, screenTex],
  );

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      <Phone3D bodyColor={bodyColor} screenColor={screenColor} />
      <mesh
        position={[0, 0.002, 0.0056]}
        material={screenMat}
        ref={(m) => {
          if (m) m.layers.set(NOINK);
        }}
      >
        <planeGeometry args={[0.066, 0.132]} />
      </mesh>
    </group>
  );
};

export type PropPoseOverride = {
  position?: Vec3;
  rotation?: Vec3;
  scale?: number | Vec3;
};

export type HandPropAnchors = {
  kardusMie?: PropPoseOverride;
  drinkCup?: PropPoseOverride;
  diegeticNote?: PropPoseOverride;
  calculatorPhone?: PropPoseOverride;
};

export type DeskPropStateOverrides = Partial<ResolvedDeskPropState>;

export interface DendaKopiSetProps {
  /** Frame animasi saat ini (`0..2699`). Default `0` (pose pembuka/loop). */
  frame?: number;
  /** ID preset cahaya untuk `<KampusSet />`. Default `'noon'`. */
  lightId?: string;
  /** Pengali glow emissive/monitor `<KampusSet />`. Default `0.95`. */
  glowScale?: number;
  /** Daftar prefix node GLB yang disembunyikan dari `<KampusSet />`. */
  hideNames?: string[];
  /** Transform dunia untuk prop yang sedang digenggam tangan 2D via `actorHandWorldPos(..., { tiltComp: true })`. */
  handAnchors?: HandPropAnchors;
  /** Override eksplisit status prop (berguna untuk `Thumbnail.tsx` atau inspeksi). */
  propStates?: DeskPropStateOverrides;
  /** Override eksplisit pose dunia per-prop. */
  propOverrides?: Partial<
    Record<'boxSign' | 'kardusMie' | 'drinkCup' | 'diegeticNote' | 'calculatorPhone' | 'coffeeSpill', PropPoseOverride>
  >;
}

const DEFAULT_HELD_POSES: Record<'kardusMie' | 'drinkCup' | 'diegeticNote' | 'calculatorPhone', { position: Vec3; rotation: Vec3 }> = {
  kardusMie: { position: [2.55, 1.0, -1.52], rotation: [0, -0.35, 0] },
  drinkCup: { position: [2.62, 1.08, -1.56], rotation: [0, 0, 0] },
  diegeticNote: { position: [1.62, 1.18, -2.25], rotation: [0, 0.35, 0] },
  calculatorPhone: { position: [-0.54, 1.22, -0.22], rotation: [0.22, 0.65, 0] },
};

/**
 * Layer 5 prop cerita 3D (`BoxSign3D`, `KardusMie3D`/`OpenKardusMie3D`, `DrinkCup3D`, `CoffeeSpillDisc`,
 * `DiegeticNote3D`, dan `CalculatorPhone3D`) yang digerakkan oleh `frame`, `handAnchors`, dan `propStates`.
 */
export const DendaKopiPropsLayer: React.FC<
  Pick<DendaKopiSetProps, 'frame' | 'handAnchors' | 'propStates' | 'propOverrides'>
> = ({ frame = 0, handAnchors, propStates, propOverrides }) => {
  const resolved = resolveDeskPropState(frame);
  const state: ResolvedDeskPropState = {
    kardusMie: propStates?.kardusMie ?? resolved.kardusMie,
    drinkCup: propStates?.drinkCup ?? resolved.drinkCup,
    diegeticNote: propStates?.diegeticNote ?? resolved.diegeticNote,
    calculatorPhone: propStates?.calculatorPhone ?? resolved.calculatorPhone,
    showCoffeeSpill:
      propStates?.showCoffeeSpill ??
      (propStates?.drinkCup !== undefined ? propStates.drinkCup === 'tipped-desk' : resolved.showCoffeeSpill),
  };

  const boxSignPos = propOverrides?.boxSign?.position ?? DESK_PROPS.boxSign.position;
  const boxSignRot = propOverrides?.boxSign?.rotation ?? DESK_PROPS.boxSign.rotation;

  const kardusHeld = state.kardusMie === 'open-held' || state.kardusMie === 'closed-held';
  const kardusPos =
    propOverrides?.kardusMie?.position ??
    (kardusHeld ? (handAnchors?.kardusMie?.position ?? DEFAULT_HELD_POSES.kardusMie.position) : DESK_PROPS.kardusMie.position);
  const kardusRot =
    propOverrides?.kardusMie?.rotation ??
    (kardusHeld ? (handAnchors?.kardusMie?.rotation ?? DEFAULT_HELD_POSES.kardusMie.rotation) : DESK_PROPS.kardusMie.rotation);
  const kardusScale = propOverrides?.kardusMie?.scale ?? (kardusHeld ? handAnchors?.kardusMie?.scale : undefined);

  const cupPos =
    propOverrides?.drinkCup?.position ??
    (state.drinkCup === 'held'
      ? (handAnchors?.drinkCup?.position ?? DEFAULT_HELD_POSES.drinkCup.position)
      : DESK_PROPS.drinkCup.position);
  const cupRot =
    propOverrides?.drinkCup?.rotation ??
    (state.drinkCup === 'held'
      ? (handAnchors?.drinkCup?.rotation ?? DEFAULT_HELD_POSES.drinkCup.rotation)
      : state.drinkCup === 'tipped-desk'
        ? DESK_PROPS.drinkCup.tippedRotation
        : DESK_PROPS.drinkCup.uprightRotation);
  const cupScale = propOverrides?.drinkCup?.scale ?? (state.drinkCup === 'held' ? handAnchors?.drinkCup?.scale : undefined);

  const notePos =
    propOverrides?.diegeticNote?.position ??
    (state.diegeticNote === 'held'
      ? (handAnchors?.diegeticNote?.position ?? DEFAULT_HELD_POSES.diegeticNote.position)
      : DESK_PROPS.diegeticNote.position);
  const noteRot =
    propOverrides?.diegeticNote?.rotation ??
    (state.diegeticNote === 'held'
      ? (handAnchors?.diegeticNote?.rotation ?? DEFAULT_HELD_POSES.diegeticNote.rotation)
      : DESK_PROPS.diegeticNote.flatRotation);
  const noteScale =
    propOverrides?.diegeticNote?.scale ?? (state.diegeticNote === 'held' ? handAnchors?.diegeticNote?.scale : undefined);

  const phonePos =
    propOverrides?.calculatorPhone?.position ??
    handAnchors?.calculatorPhone?.position ??
    DEFAULT_HELD_POSES.calculatorPhone.position;
  const phoneRot =
    propOverrides?.calculatorPhone?.rotation ??
    handAnchors?.calculatorPhone?.rotation ??
    DEFAULT_HELD_POSES.calculatorPhone.rotation;
  const phoneScale = propOverrides?.calculatorPhone?.scale ?? handAnchors?.calculatorPhone?.scale;

  const spillPos = propOverrides?.coffeeSpill?.position ?? DESK_PROPS.coffeeSpill.position;
  const spillRot = propOverrides?.coffeeSpill?.rotation ?? ([0, 0, 0] as Vec3);

  return (
    <>
      <BoxSign3D
        position={boxSignPos}
        rotation={boxSignRot}
        scale={propOverrides?.boxSign?.scale}
        title={DESK_PROPS.boxSign.title}
        subtitle={DESK_PROPS.boxSign.subtitle}
        width={DESK_PROPS.boxSign.width}
        height={DESK_PROPS.boxSign.height}
        depth={DESK_PROPS.boxSign.depth}
        frameColor={DESK_PROPS.boxSign.frameColor}
        faceColor={DESK_PROPS.boxSign.faceColor}
        textColor={DESK_PROPS.boxSign.textColor}
      />

      {state.kardusMie === 'open-held' || state.kardusMie === 'open-desk' ? (
        <OpenKardusMie3D position={kardusPos} rotation={kardusRot} scale={kardusScale} />
      ) : (
        <KardusMie3D position={kardusPos} rotation={kardusRot} scale={kardusScale} />
      )}

      {state.drinkCup !== 'concealed' ? (
        <DrinkCup3D
          position={cupPos}
          rotation={cupRot}
          scale={cupScale}
          cupColor={DESK_PROPS.drinkCup.cupColor}
          rimColor={DESK_PROPS.drinkCup.rimColor}
          liquidColor={DESK_PROPS.drinkCup.liquidColor}
          withStraw={DESK_PROPS.drinkCup.withStraw}
        />
      ) : null}

      {state.showCoffeeSpill ? <CoffeeSpillDisc position={spillPos} rotation={spillRot} /> : null}

      {state.diegeticNote !== 'none' ? (
        <DiegeticNote3D
          position={notePos}
          rotation={noteRot}
          scale={noteScale}
          title={DESK_PROPS.diegeticNote.title}
          subtitle={DESK_PROPS.diegeticNote.subtitle}
          width={DESK_PROPS.diegeticNote.width}
          height={DESK_PROPS.diegeticNote.height}
          bgColor={DESK_PROPS.diegeticNote.bgColor}
          inkColor={DESK_PROPS.diegeticNote.inkColor}
          borderColor={DESK_PROPS.diegeticNote.borderColor}
        />
      ) : null}

      {state.calculatorPhone === 'held' ? (
        <CalculatorPhone3D position={phonePos} rotation={phoneRot} scale={phoneScale} />
      ) : null}
    </>
  );
};

/**
 * Set panggung lengkap `denda-kopi-lab-250rb`: `<KampusSet lightId="noon" glowScale={0.95} />`
 * beserta seluruh 5 prop cerita 3D dan aksen tumpahan kopi.
 */
export const DendaKopiSet: React.FC<DendaKopiSetProps> = ({
  frame = 0,
  lightId = 'noon',
  glowScale = 0.95,
  hideNames,
  handAnchors,
  propStates,
  propOverrides,
}) => {
  return (
    <>
      <KampusSet lightId={lightId} glowScale={glowScale} hideNames={hideNames} />
      <DendaKopiPropsLayer
        frame={frame}
        handAnchors={handAnchors}
        propStates={propStates}
        propOverrides={propOverrides}
      />
    </>
  );
};
