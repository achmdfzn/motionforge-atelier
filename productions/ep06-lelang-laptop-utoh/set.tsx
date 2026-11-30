import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  BoxSign3D,
  DiegeticNote3D,
  Laptop3D,
  NOINK,
  WARKOP_SPOTS,
  WarkopSet,
  useTwoToneMaterial,
  type Vec3,
} from '../../engine';

export const EP06_SPOTS = {
  /** Bang Utoh berdiri di samping kanan meja kiri agar bebas tabrakan dengan WK_TableL_Top & WK_BenchL_Top (>= 0.04 m). */
  utohStand: [-0.62, 0, 0.72] as Vec3,
  /** Bu Siti di belakang konter warkop (memakai ergonomicBaseY 0.44 dari WARKOP_SPOT_META). */
  buSitiCounter: [WARKOP_SPOTS.counterKeeper[0], 0.44, WARKOP_SPOTS.counterKeeper[2]] as Vec3,
  /** Debut Bang Dimas duduk di kursi merah meja kanan (`stance: 'sit'`, seatY 0.483). */
  dimasSeat: WARKOP_SPOTS.rightTableSeat,
  /** Ebot berdiri di tengah-kanan warkop (x=0.46, 100% bebas dari bingkai kanan PapanLelang3D). */
  ebotStand: [0.46, 0, -0.25] as Vec3,
  /** Debut Mas Arya (botak + peci) masuk dari sisi kiri dalam sudut 3/4 bersih tanpa mengoklusi Bang Utoh/Oyen. */
  aryaStart: [-1.62, 0, 1.18] as Vec3,
  aryaInspect: [-1.52, 0, 1.38] as Vec3,
  /** Si Oyen duduk di atas meja kiri kanan laptop (`y = 0.77` presisi di WK_TableL_Top). */
  oyenTable: WARKOP_SPOTS.catTable,
  /** Posisi Laptop3D di permukaan meja kiri (`y = 0.77`). */
  laptopTable: WARKOP_SPOTS.laptopTable,
  /** Papan lelang 3D di sebelah kiri Ebot. */
  papanLelang: [-0.26, 1.18, -0.18] as Vec3,
} as const;

export type Ep06SetState = {
  bulbSwings: readonly [number, number, number];
  /** Angkat laptop sedikit pada saat hentakan Frame 0 & persiapan loop. */
  laptopLiftY: number;
  /** Tampilkan layar kode `1  mmmmmmmeeeee|` saat Mas Arya mengecek laptop (f630..1784). */
  showOyenCode: boolean;
  /** Opacity crossfade halus layar kode Oyen (0..1) agar tidak pop 1-frame saat reset loop. */
  oyenCodeOpacity: number;
  /** Teks papan lelang dinamis (NOINK). */
  boardTitle: string;
  boardSubtitle: string;
  /** Skala pop saat angka bid di Papan Lelang berubah (1.0 normal, >1.0 saat pop). */
  boardScale: number;
  /** Progress dorongan uang 5RB + 2 ikan asin dari Si Oyen ke laptop (0..1). */
  oyenOfferT: number;
  /** Skala prop tawaran Oyen (0..1) agar muncul & surut mulus tanpa pop 1-frame. */
  oyenOfferScale: number;
  /** Skala springPop Surat Deadline Pak RT (0 = tersembunyi, >0 = tampil di depan dada Ebot). */
  deadlineScale: number;
  /** Skala springPop untuk 3 papan pilihan penonton A / B / C (0 = tersembunyi). */
  choiceScaleA: number;
  choiceScaleB: number;
  choiceScaleC: number;
  /** Active highlight pulse (0..1) saat opsi A / B / C sedang disebut Bang Utoh. */
  choiceActiveA: number;
  choiceActiveB: number;
  choiceActiveC: number;
};

function makeHookScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 0, 512, 76);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 40px system-ui, Segoe UI, sans-serif';
    ctx.fillText('DARURAT UTANG!', 256, 39);
    ctx.fillStyle = '#fde047';
    ctx.font = '900 66px system-ui, Segoe UI, sans-serif';
    ctx.fillText('UTANG 320RB', 256, 158);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '800 38px system-ui, Segoe UI, sans-serif';
    ctx.fillText('LELANG: 300RB', 256, 246);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeCodeScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 512, 42);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(24, 21, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(48, 21, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(72, 21, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 20px monospace';
    ctx.fillText('skripsi_final_v9.ts', 98, 28);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '900 36px monospace';
    ctx.fillText('1  mmmmmmmeeeee|', 32, 134);
    ctx.fillStyle = '#f97316';
    ctx.font = '800 24px system-ui, sans-serif';
    ctx.fillText('0 ERROR · BY MANDOR OYEN', 32, 212);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const LaptopScreenOverlay: React.FC<{
  position: Vec3;
  rotZ: number;
  showOyenCode: boolean;
  codeOpacity: number;
}> = ({ position, rotZ, showOyenCode, codeOpacity }) => {
  const hookTex = useMemo(() => makeHookScreenTexture(), []);
  const codeTex = useMemo(() => makeCodeScreenTexture(), []);
  const hookMat = useMemo(() => new THREE.MeshBasicMaterial({ map: hookTex }), [hookTex]);
  const codeMat = useMemo(
    () => new THREE.MeshBasicMaterial({ map: codeTex, transparent: true, opacity: 1 }),
    [codeTex],
  );
  codeMat.opacity = codeOpacity;
  useEffect(
    () => () => {
      hookMat.dispose();
      codeMat.dispose();
      hookTex.dispose();
      codeTex.dispose();
    },
    [hookMat, codeMat, hookTex, codeTex],
  );
  const lidRad = -((180 - 108) * Math.PI) / 180;
  return (
    <group position={position} rotation={[0, 0.35, rotZ]}>
      <group position={[0, 0.014, -0.106]} rotation={[lidRad, 0, 0]}>
        <mesh
          position={[0, 0.108, 0.0075]}
          material={hookMat}
          ref={(m) => {
            if (m) m.layers.set(NOINK);
          }}
        >
          <planeGeometry args={[0.292, 0.184]} />
        </mesh>
        {showOyenCode && codeOpacity > 0.005 ? (
          <mesh
            position={[0, 0.108, 0.008]}
            material={codeMat}
            ref={(m) => {
              if (m) m.layers.set(NOINK);
            }}
          >
            <planeGeometry args={[0.292, 0.184]} />
          </mesh>
        ) : null}
      </group>
    </group>
  );
};

/** Prop 3D Uang 5RB + 2 Ikan Asin yang didorong Si Oyen di meja warkop (100% di dalam batas WK_TableL_Top: maxX <= -1.095, maxZ <= 0.58). */
const OyenOfferProps3D: React.FC<{ offerT: number; offerScale: number }> = ({ offerT, offerScale }) => {
  const fishMat = useTwoToneMaterial({ color: '#9ca8b8' }, []);
  const bellyMat = useTwoToneMaterial({ color: '#dbe4ee' }, []);
  if (offerT <= 0.01 || offerScale <= 0.01) return null;

  const x = -1.205 - offerT * 0.015;
  const z = 0.4 + offerT * 0.055;
  return (
    <group position={[x, 0.774, z]} scale={offerScale}>
      {/* Uang 5RB diegetik (NOINK) */}
      <DiegeticNote3D
        position={[0, 0.004, 0]}
        rotation={[-Math.PI / 2, 0, 0.12]}
        title="Rp 5.000"
        subtitle="TAWARAN OYEN"
        width={0.14}
        height={0.072}
        bgColor="#f4dfb6"
        inkColor="#6e471b"
        borderColor="#a86d28"
      />
      {/* 2 Ikan Asin 3D sejajar di depan uang kertas, tetap >= 0.01 m clearance penuh (termasuk rotasi & ekor) & maxX <= -1.095, maxZ <= 0.58 */}
      <group position={[0.05, 0.012, 0.086]} rotation={[0, 0.22, 0]}>
        <mesh scale={[1.8, 0.42, 0.72]} castShadow material={fishMat}>
          <sphereGeometry args={[0.026, 12, 10]} />
        </mesh>
        <mesh position={[-0.048, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow material={bellyMat}>
          <coneGeometry args={[0.018, 0.026, 4]} />
        </mesh>
      </group>
      <group position={[-0.07, 0.012, 0.086]} rotation={[0, -0.18, 0]}>
        <mesh scale={[1.7, 0.4, 0.68]} castShadow material={fishMat}>
          <sphereGeometry args={[0.024, 12, 10]} />
        </mesh>
        <mesh position={[-0.045, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow material={bellyMat}>
          <coneGeometry args={[0.016, 0.024, 4]} />
        </mesh>
      </group>
    </group>
  );
};

export const SetPieces: React.FC<{ state: Ep06SetState }> = ({ state }) => {
  const standMat = useTwoToneMaterial({ color: '#5c402c' }, []);
  const laptopPos: Vec3 = [
    EP06_SPOTS.laptopTable[0],
    EP06_SPOTS.laptopTable[1] + state.laptopLiftY,
    EP06_SPOTS.laptopTable[2],
  ];
  const laptopRotZ = state.laptopLiftY * 1.35;

  return (
    <group name="EP06_WarkopSet">
      <WarkopSet lightId="noon" bulbSwings={state.bulbSwings} />

      {/* Laptop kuliah Bang Utoh di meja kiri (layar UTANG 320RB di f0..629 -> 1 mmmmmmmeeeee| di f630+) */}
      <Laptop3D
        position={laptopPos}
        rotation={[0, 0.35, laptopRotZ]}
        bodyColor="#2d3440"
        screenColor="#0f172a"
        lidAngleDeg={108}
      />
      <LaptopScreenOverlay
        position={laptopPos}
        rotZ={laptopRotZ}
        showOyenCode={state.showOyenCode}
        codeOpacity={state.oyenCodeOpacity}
      />

      {/* Papan Lelang Diegetik 3D (dasar tiang menapak presisi di y = 0.000m + boardPop saat bid berubah) */}
      <group position={EP06_SPOTS.papanLelang} rotation={[0, -0.18, 0]}>
        <mesh position={[0, -0.59, -0.02]} castShadow receiveShadow material={standMat}>
          <boxGeometry args={[0.055, 1.18, 0.045]} />
        </mesh>
        <BoxSign3D
          position={[0, 0, 0]}
          scale={state.boardScale}
          title={state.boardTitle}
          subtitle={state.boardSubtitle}
          width={0.78}
          height={0.38}
          depth={0.045}
          frameColor="#3b281c"
          faceColor="#1f2933"
          textColor="#f8fafc"
        />
      </group>

      {/* Tawaran 5RB + 2 Ikan Asin dari Si Oyen */}
      <OyenOfferProps3D offerT={state.oyenOfferT} offerScale={state.oyenOfferScale} />

      {/* Surat Deadline Pak RT (B6 — di level dada/pinggang y=0.81 agar mulut & dagu Ebot 100% bebas oklusi dan dipegang kedua tangan) */}
      {state.deadlineScale > 0.01 ? (
        <DiegeticNote3D
          position={[0.4, 0.81, -0.04]}
          rotation={[0, -0.04, 0.02]}
          scale={state.deadlineScale}
          title="DEADLINE BESOK 12.00"
          subtitle="UTANG 320RB · KAS RT 04"
          width={0.36}
          height={0.22}
          bgColor="#fef3c7"
          inkColor="#991b1b"
          borderColor="#dc2626"
        />
      ) : null}

      {/* 3 Papan Pilihan Penonton Diegetik 3D (B7) — aman di 4-platform safe-zone (x: 8%-78%, y: 44%-73%) & bebas Oyen/SUB_STACK */}
      {state.choiceScaleA > 0.01 ? (
        <BoxSign3D
          position={[-0.84, 0.9, 1.44 + state.choiceActiveA * 0.04]}
          rotation={[0, 0.04, 0]}
          scale={state.choiceScaleA * (1 + state.choiceActiveA * 0.07)}
          title="A · LEPAS KE OYEN"
          subtitle="JUAL 5RB + 2 IKAN ASIN"
          width={0.6}
          height={0.135}
          depth={0.032}
          frameColor="#0284c7"
          faceColor="#e0f2fe"
          textColor="#0c4a6e"
        />
      ) : null}
      {state.choiceScaleB > 0.01 ? (
        <BoxSign3D
          position={[-0.84, 0.73, 1.44 + state.choiceActiveB * 0.04]}
          rotation={[0, 0.04, 0]}
          scale={state.choiceScaleB * (1 + state.choiceActiveB * 0.07)}
          title="B · NGAMEN BARENG EBOT"
          subtitle="BATAL JUAL LAPTOP"
          width={0.6}
          height={0.135}
          depth={0.032}
          frameColor="#d97706"
          faceColor="#fef3c7"
          textColor="#78350f"
        />
      ) : null}
      {state.choiceScaleC > 0.01 ? (
        <BoxSign3D
          position={[-0.84, 0.56, 1.44 + state.choiceActiveC * 0.04]}
          rotation={[0, 0.04, 0]}
          scale={state.choiceScaleC * (1 + state.choiceActiveC * 0.07)}
          title="C · BALIK KE BAKMIE"
          subtitle="NYERAH KE MANDOR OYEN"
          width={0.6}
          height={0.135}
          depth={0.032}
          frameColor="#dc2626"
          faceColor="#fee2e2"
          textColor="#7f1d1d"
        />
      ) : null}
    </group>
  );
};
