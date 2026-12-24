import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { Vec3 } from '../core/easing';
import { NOINK } from '../post/layers';
import { useTwoToneMaterial } from '../stage/Stage';

export type Prop3DBaseProps = {
  position?: Vec3;
  rotation?: Vec3;
  scale?: number | Vec3;
};

function normalizeScale(scale?: number | Vec3): Vec3 {
  if (scale === undefined) return [1, 1, 1];
  return typeof scale === 'number' ? [scale, scale, scale] : scale;
}

/**
 * Mangkuk Bakmie 3D matte terkalibrasi (`useTwoToneMaterial`, zero kilap plastik).
 * Cocok ditempel langsung ke tangan karakter 2D via `actorHandWorldPos()` atau diletakkan di meja/konter.
 */
export const BakmieBowl3D: React.FC<
  Prop3DBaseProps & {
    bowlColor?: string;
    rimColor?: string;
    withChopsticks?: boolean;
  }
> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, bowlColor = '#f4efe4', rimColor = '#c9473a', withChopsticks = true }) => {
  const bowlMat = useTwoToneMaterial({ color: bowlColor }, [bowlColor]);
  const rimMat = useTwoToneMaterial({ color: rimColor }, [rimColor]);
  const noodleMat = useTwoToneMaterial({ color: '#e6b84c' }, []);
  const brothMat = useTwoToneMaterial({ color: '#b57b3a' }, []);
  const greenMat = useTwoToneMaterial({ color: '#4d8a3f' }, []);
  const chickenMat = useTwoToneMaterial({ color: '#c48d56' }, []);
  const stickMat = useTwoToneMaterial({ color: '#8f5d38' }, []);

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      {/* Kaki mangkuk */}
      <mesh position={[0, 0.009, 0]} castShadow receiveShadow material={bowlMat}>
        <cylinderGeometry args={[0.044, 0.04, 0.018, 18]} />
      </mesh>
      {/* Badan mangkuk */}
      <mesh position={[0, 0.046, 0]} castShadow receiveShadow material={bowlMat}>
        <cylinderGeometry args={[0.088, 0.046, 0.068, 20]} />
      </mesh>
      {/* Lis bibir mangkuk khas ayam jago */}
      <mesh position={[0, 0.079, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow material={rimMat}>
        <torusGeometry args={[0.088, 0.0045, 8, 22]} />
      </mesh>
      {/* Permukaan kuah */}
      <mesh position={[0, 0.067, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={brothMat}>
        <circleGeometry args={[0.081, 20]} />
      </mesh>
      {/* Gundukan mie kuning */}
      <mesh position={[0, 0.072, 0]} scale={[1, 0.34, 1]} castShadow receiveShadow material={noodleMat}>
        <sphereGeometry args={[0.07, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
      </mesh>
      {/* Topping ayam kecap & sawi hijau */}
      <mesh position={[-0.025, 0.082, 0.015]} scale={[1.1, 0.55, 0.9]} castShadow material={chickenMat}>
        <sphereGeometry args={[0.024, 12, 10]} />
      </mesh>
      <mesh position={[0.028, 0.08, -0.012]} scale={[1.2, 0.45, 0.85]} castShadow material={greenMat}>
        <sphereGeometry args={[0.024, 12, 10]} />
      </mesh>
      {withChopsticks ? (
        <group position={[0.02, 0.088, 0.01]} rotation={[0.08, 0.42, -0.18]}>
          <mesh position={[0, 0, -0.006]} rotation={[0, 0, Math.PI / 2]} castShadow material={stickMat}>
            <cylinderGeometry args={[0.0028, 0.0038, 0.19, 8]} />
          </mesh>
          <mesh position={[0, 0, 0.006]} rotation={[0, 0.06, Math.PI / 2]} castShadow material={stickMat}>
            <cylinderGeometry args={[0.0028, 0.0038, 0.19, 8]} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

/**
 * Gelas Kopi / Minuman 3D matte terkalibrasi (`useTwoToneMaterial`), siap dipakai di tangan via `actorHandWorldPos()`.
 */
export const DrinkCup3D: React.FC<
  Prop3DBaseProps & {
    cupColor?: string;
    rimColor?: string;
    liquidColor?: string;
    withStraw?: boolean;
  }
> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  cupColor = '#d97736',
  rimColor = '#f7eee2',
  liquidColor = '#2b1810',
  withStraw = false,
}) => {
  const cupMat = useTwoToneMaterial({ color: cupColor }, [cupColor]);
  const rimMat = useTwoToneMaterial({ color: rimColor }, [rimColor]);
  const liquidMat = useTwoToneMaterial({ color: liquidColor }, [liquidColor]);
  const strawMat = useTwoToneMaterial({ color: '#e5534b' }, []);

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      <mesh castShadow receiveShadow material={cupMat}>
        <cylinderGeometry args={[0.044, 0.036, 0.098, 18]} />
      </mesh>
      <mesh position={[0, 0.048, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow material={rimMat}>
        <torusGeometry args={[0.044, 0.004, 8, 18]} />
      </mesh>
      <mesh position={[0, 0.044, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={liquidMat}>
        <circleGeometry args={[0.04, 18]} />
      </mesh>
      {withStraw ? (
        <mesh position={[0.012, 0.072, 0]} rotation={[0, 0, -0.22]} castShadow material={strawMat}>
          <cylinderGeometry args={[0.0032, 0.0032, 0.09, 8]} />
        </mesh>
      ) : null}
    </group>
  );
};

function makeNoteTexture(
  title: string,
  subtitle: string | undefined,
  bgColor: string,
  inkColor: string,
  borderColor: string,
): THREE.CanvasTexture {
  const w = 512;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 14;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = inkColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 58px system-ui, Segoe UI, sans-serif';
    ctx.fillText(title, w / 2, subtitle ? h * 0.4 : h * 0.5, w - 64);
    if (subtitle) {
      ctx.font = '700 34px system-ui, Segoe UI, sans-serif';
      ctx.globalAlpha = 0.86;
      ctx.fillText(subtitle, w / 2, h * 0.68, w - 64);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Catatan / Kertas Laminated Diegetik 3D (`CanvasTexture` bersih di layer `NOINK`, dispose otomatis).
 */
export const DiegeticNote3D: React.FC<
  Prop3DBaseProps & {
    title: string;
    subtitle?: string;
    width?: number;
    height?: number;
    bgColor?: string;
    inkColor?: string;
    borderColor?: string;
  }
> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  title,
  subtitle,
  width = 0.34,
  height = 0.21,
  bgColor = '#f7eed8',
  inkColor = '#211c17',
  borderColor = '#b54a35',
}) => {
  const backingMat = useTwoToneMaterial({ color: '#d8cdb8' }, []);
  const tex = useMemo(
    () => makeNoteTexture(title, subtitle, bgColor, inkColor, borderColor),
    [title, subtitle, bgColor, inkColor, borderColor],
  );
  const faceMat = useMemo(() => new THREE.MeshBasicMaterial({ map: tex }), [tex]);

  useEffect(
    () => () => {
      faceMat.dispose();
      tex.dispose();
    },
    [faceMat, tex],
  );

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      <mesh castShadow receiveShadow material={backingMat}>
        <boxGeometry args={[width, height, 0.008]} />
      </mesh>
      <mesh
        position={[0, 0, 0.0048]}
        material={faceMat}
        ref={(m) => {
          if (m) m.layers.set(NOINK);
        }}
      >
        <planeGeometry args={[width * 0.96, height * 0.94]} />
      </mesh>
    </group>
  );
};

/**
 * Papan Nama / Plang 3D berbingkai kayu/besi matte dengan wajah teks tajam anti-ink (`NOINK`).
 */
export const BoxSign3D: React.FC<
  Prop3DBaseProps & {
    title: string;
    subtitle?: string;
    width?: number;
    height?: number;
    depth?: number;
    frameColor?: string;
    faceColor?: string;
    textColor?: string;
  }
> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  title,
  subtitle,
  width = 0.72,
  height = 0.34,
  depth = 0.05,
  frameColor = '#4a3525',
  faceColor = '#f5ecd7',
  textColor = '#1e1916',
}) => {
  const frameMat = useTwoToneMaterial({ color: frameColor }, [frameColor]);
  const tex = useMemo(
    () => makeNoteTexture(title, subtitle, faceColor, textColor, frameColor),
    [title, subtitle, faceColor, textColor, frameColor],
  );
  const faceMat = useMemo(() => new THREE.MeshBasicMaterial({ map: tex }), [tex]);

  useEffect(
    () => () => {
      faceMat.dispose();
      tex.dispose();
    },
    [faceMat, tex],
  );

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      <mesh castShadow receiveShadow material={frameMat}>
        <boxGeometry args={[width, height, depth]} />
      </mesh>
      <mesh
        position={[0, 0, depth * 0.5 + 0.002]}
        material={faceMat}
        ref={(m) => {
          if (m) m.layers.set(NOINK);
        }}
      >
        <planeGeometry args={[width * 0.92, height * 0.86]} />
      </mesh>
    </group>
  );
};

/**
 * Ponsel 3D matte dengan layar menyala lembut di bawah ambang bloom (`0.88`).
 */
export const Phone3D: React.FC<
  Prop3DBaseProps & {
    bodyColor?: string;
    screenColor?: string;
  }
> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, bodyColor = '#242933', screenColor = '#7ec8e3' }) => {
  const bodyMat = useTwoToneMaterial({ color: bodyColor }, [bodyColor]);
  const screenMat = useMemo(() => new THREE.MeshBasicMaterial({ color: screenColor }), [screenColor]);
  useEffect(() => () => screenMat.dispose(), [screenMat]);

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      <mesh castShadow receiveShadow material={bodyMat}>
        <boxGeometry args={[0.074, 0.148, 0.009]} />
      </mesh>
      <mesh
        position={[0, 0.002, 0.0052]}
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

/**
 * Laptop 3D matte siap pakai di meja warkop/kost/kampus atau digenggam karakter.
 */
export const Laptop3D: React.FC<
  Prop3DBaseProps & {
    bodyColor?: string;
    screenColor?: string;
    /** Sudut bukaan layar dalam derajat (default 108°). */
    lidAngleDeg?: number;
  }
> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  bodyColor = '#3a404a',
  screenColor = '#2c3d55',
  lidAngleDeg = 108,
}) => {
  const bodyMat = useTwoToneMaterial({ color: bodyColor }, [bodyColor]);
  const keysMat = useTwoToneMaterial({ color: '#1d2026' }, []);
  const screenMat = useMemo(() => new THREE.MeshBasicMaterial({ color: screenColor }), [screenColor]);
  useEffect(() => () => screenMat.dispose(), [screenMat]);

  const lidRad = -((180 - lidAngleDeg) * Math.PI) / 180;

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      {/* Base laptop */}
      <mesh position={[0, 0.008, 0]} castShadow receiveShadow material={bodyMat}>
        <boxGeometry args={[0.32, 0.015, 0.22]} />
      </mesh>
      {/* Keyboard deck */}
      <mesh position={[0, 0.0162, 0.008]} receiveShadow material={keysMat}>
        <boxGeometry args={[0.275, 0.002, 0.115]} />
      </mesh>
      {/* Engsel + layar */}
      <group position={[0, 0.014, -0.106]} rotation={[lidRad, 0, 0]}>
        <mesh position={[0, 0.108, 0]} castShadow receiveShadow material={bodyMat}>
          <boxGeometry args={[0.32, 0.215, 0.009]} />
        </mesh>
        <mesh
          position={[0, 0.108, 0.0052]}
          material={screenMat}
          ref={(m) => {
            if (m) m.layers.set(NOINK);
          }}
        >
          <planeGeometry args={[0.295, 0.188]} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * 1. Kentongan Bambu + Pemukul Kayu 3D matte (khas Pos Ronda & patroli malam Indonesia).
 */
export const Kentongan3D: React.FC<
  Prop3DBaseProps & {
    bambooColor?: string;
    withMallet?: boolean;
  }
> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, bambooColor = '#c8a15a', withMallet = true }) => {
  const bambooMat = useTwoToneMaterial({ color: bambooColor }, [bambooColor]);
  const slotMat = useTwoToneMaterial({ color: '#3b2412' }, []);
  const ropeMat = useTwoToneMaterial({ color: '#5c4632' }, []);
  const malletMat = useTwoToneMaterial({ color: '#7a4b26' }, []);

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      {/* Tabung bambu */}
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow material={bambooMat}>
        <cylinderGeometry args={[0.056, 0.06, 0.48, 16]} />
      </mesh>
      {/* Ruas cincin bambu atas & bawah */}
      <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]} material={slotMat}>
        <torusGeometry args={[0.06, 0.005, 6, 16]} />
      </mesh>
      <mesh position={[0, 0.44, 0]} rotation={[Math.PI / 2, 0, 0]} material={slotMat}>
        <torusGeometry args={[0.056, 0.005, 6, 16]} />
      </mesh>
      {/* Celah bunyi vertikal */}
      <mesh position={[0, 0.24, 0.055]} material={slotMat}>
        <boxGeometry args={[0.022, 0.28, 0.012]} />
      </mesh>
      {/* Tali gantung */}
      <mesh position={[0, 0.51, 0]} castShadow material={ropeMat}>
        <cylinderGeometry args={[0.006, 0.006, 0.08, 8]} />
      </mesh>
      {withMallet ? (
        <group position={[0.09, 0.16, 0.03]} rotation={[0.1, 0.1, -0.35]}>
          <mesh castShadow material={malletMat}>
            <cylinderGeometry args={[0.013, 0.011, 0.26, 10]} />
          </mesh>
          <mesh position={[0, 0.12, 0]} castShadow material={malletMat}>
            <sphereGeometry args={[0.02, 10, 8]} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

/**
 * 2. Sandal Jepit khas Indonesia 3D matte (mode sepasang atau tunggal).
 */
export const SandalJepit3D: React.FC<
  Prop3DBaseProps & {
    strapColor?: string;
    soleColor?: string;
    pair?: boolean;
  }
> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, strapColor = '#1d6ec2', soleColor = '#f4f1ea', pair = true }) => {
  const soleMat = useTwoToneMaterial({ color: soleColor }, [soleColor]);
  const strapMat = useTwoToneMaterial({ color: strapColor }, [strapColor]);
  const offsets = pair ? [-0.065, 0.065] : [0];

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      {offsets.map((ox, idx) => (
        <group key={idx} position={[ox, 0, 0]} rotation={[0, idx === 0 ? 0.06 : -0.08, 0]}>
          <mesh position={[0, 0.008, 0]} castShadow receiveShadow material={soleMat}>
            <boxGeometry args={[0.095, 0.016, 0.25]} />
          </mesh>
          <mesh position={[-0.022, 0.024, 0.02]} rotation={[0.32, 0.25, -0.25]} castShadow material={strapMat}>
            <cylinderGeometry args={[0.006, 0.006, 0.095, 8]} />
          </mesh>
          <mesh position={[0.022, 0.024, 0.02]} rotation={[0.32, -0.25, 0.25]} castShadow material={strapMat}>
            <cylinderGeometry args={[0.006, 0.006, 0.095, 8]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * 3a. Toples Kerupuk Warung 3D (tabung bening bertutup warna + isi kerupuk putih).
 * `kerupukCount` (0–3) mengatur isi (0 = toples kosong). `lidOffset` / `lidRotation` menggeser tutup relatif ke
 * posisi tertutupnya (ruang lokal toples, meter/radian), mis. saat tutup diangkat tangan via `actorHandWorldPos`.
 */
export const ToplesKerupuk3D: React.FC<
  Prop3DBaseProps & {
    lidColor?: string;
    kerupukCount?: number;
    lidOffset?: [number, number, number];
    lidRotation?: [number, number, number];
  }
> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  lidColor = '#1e64b8',
  kerupukCount = 3,
  lidOffset = [0, 0, 0],
  lidRotation = [0, 0, 0],
}) => {
  const lidMat = useTwoToneMaterial({ color: lidColor }, [lidColor]);
  const kerupukMat = useTwoToneMaterial({ color: '#f3ebd8' }, []);
  const glassMat = useMemo(
    () =>
      new THREE.MeshLambertMaterial({
        color: '#dff2f8',
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [],
  );
  useEffect(() => () => glassMat.dispose(), [glassMat]);

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      <mesh
        position={[0, 0.13, 0]}
        material={glassMat}
        renderOrder={2}
        ref={(m) => {
          if (m) m.layers.set(NOINK);
        }}
      >
        <cylinderGeometry args={[0.095, 0.095, 0.26, 18]} />
      </mesh>
      {[0.055, 0.115, 0.175].slice(0, Math.max(0, Math.min(3, Math.round(kerupukCount)))).map((ky, i) => (
        <mesh key={i} position={[i % 2 === 0 ? -0.015 : 0.018, ky, i === 1 ? 0.015 : -0.01]} castShadow material={kerupukMat}>
          <dodecahedronGeometry args={[0.055, 0]} />
        </mesh>
      ))}
      <mesh
        position={[lidOffset[0], 0.275 + lidOffset[1], lidOffset[2]]}
        rotation={lidRotation}
        castShadow
        receiveShadow
        material={lidMat}
      >
        <cylinderGeometry args={[0.1, 0.098, 0.036, 18]} />
      </mesh>
    </group>
  );
};

/**
 * 3b. Piring Gorengan + Cabai Rawit Hijau 3D matte (khas Warkop & Pos Ronda).
 */
export const GorenganPlate3D: React.FC<Prop3DBaseProps> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => {
  const plateMat = useTwoToneMaterial({ color: '#c88c42' }, []);
  const friedMat = useTwoToneMaterial({ color: '#c97c24' }, []);
  const chiliMat = useTwoToneMaterial({ color: '#3c9638' }, []);

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      <mesh position={[0, 0.01, 0]} castShadow receiveShadow material={plateMat}>
        <cylinderGeometry args={[0.105, 0.075, 0.02, 18]} />
      </mesh>
      {[
        [-0.038, 0.03, -0.02, 0.2],
        [0.036, 0.03, -0.018, -0.35],
        [-0.02, 0.032, 0.036, 0.4],
        [0.022, 0.048, 0.015, -0.15],
      ].map(([gx, gy, gz, rotY], i) => (
        <mesh key={i} position={[gx, gy, gz]} rotation={[0.15, rotY, 0.08]} castShadow material={friedMat}>
          <boxGeometry args={[0.068, 0.022, 0.048]} />
        </mesh>
      ))}
      <mesh position={[0.06, 0.026, 0.04]} rotation={[0.2, 0.6, 1.3]} material={chiliMat}>
        <cylinderGeometry args={[0.004, 0.008, 0.038, 8]} />
      </mesh>
    </group>
  );
};

/**
 * 4a. Tabung Gas LPG 3 Kg ("Gas Melon" hijau khas Indonesia) 3D matte.
 */
export const TabungGas3kg3D: React.FC<Prop3DBaseProps> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => {
  const greenMat = useTwoToneMaterial({ color: '#6ba84f' }, []);
  const ringMat = useTwoToneMaterial({ color: '#4c7e38' }, []);
  const valveMat = useTwoToneMaterial({ color: '#b59442' }, []);

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      <mesh position={[0, 0.02, 0]} castShadow receiveShadow material={ringMat}>
        <cylinderGeometry args={[0.115, 0.125, 0.04, 16]} />
      </mesh>
      <mesh position={[0, 0.18, 0]} castShadow receiveShadow material={greenMat}>
        <cylinderGeometry args={[0.13, 0.13, 0.28, 18]} />
      </mesh>
      <mesh position={[0, 0.32, 0]} scale={[1, 0.55, 1]} castShadow material={greenMat}>
        <sphereGeometry args={[0.13, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh position={[0, 0.385, 0]} castShadow material={ringMat}>
        <cylinderGeometry args={[0.075, 0.082, 0.055, 14, 1, true]} />
      </mesh>
      <mesh position={[0, 0.38, 0]} material={valveMat}>
        <cylinderGeometry args={[0.014, 0.014, 0.05, 8]} />
      </mesh>
    </group>
  );
};

/**
 * 4b. Galon Air Mineral 19L 3D (biru bening bertutup biru tua).
 */
export const Galon3D: React.FC<Prop3DBaseProps> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => {
  const capMat = useTwoToneMaterial({ color: '#1b4f9c' }, []);
  const bodyMat = useMemo(
    () =>
      new THREE.MeshLambertMaterial({
        color: '#4da3e0',
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
      }),
    [],
  );
  useEffect(() => () => bodyMat.dispose(), [bodyMat]);

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      {/* Badan bening di layer NOINK, sama seperti kaca `ToplesKerupuk3D`: tinta tidak menggambar tepi di balik plastik. */}
      <mesh
        position={[0, 0.19, 0]}
        castShadow
        material={bodyMat}
        renderOrder={2}
        ref={(m) => {
          if (m) m.layers.set(NOINK);
        }}
      >
        <cylinderGeometry args={[0.135, 0.135, 0.38, 18]} />
      </mesh>
      <mesh
        position={[0, 0.41, 0]}
        material={bodyMat}
        renderOrder={2}
        ref={(m) => {
          if (m) m.layers.set(NOINK);
        }}
      >
        <cylinderGeometry args={[0.036, 0.132, 0.065, 16]} />
      </mesh>
      <mesh position={[0, 0.455, 0]} castShadow material={capMat}>
        <cylinderGeometry args={[0.034, 0.034, 0.036, 12]} />
      </mesh>
    </group>
  );
};

/**
 * 5. Sapu Lidi 3D matte (berkas lidi kelapa + ikatan rotan + gagang).
 */
export const SapuLidi3D: React.FC<Prop3DBaseProps> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => {
  const lidiMat = useTwoToneMaterial({ color: '#b89452' }, []);
  const tieMat = useTwoToneMaterial({ color: '#6b3e22' }, []);
  const handleMat = useTwoToneMaterial({ color: '#8f6538' }, []);

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow material={lidiMat}>
        <cylinderGeometry args={[0.028, 0.105, 0.48, 12]} />
      </mesh>
      <mesh position={[0, 0.46, 0]} castShadow material={tieMat}>
        <cylinderGeometry args={[0.032, 0.035, 0.07, 12]} />
      </mesh>
      <mesh position={[0, 0.82, 0]} castShadow material={handleMat}>
        <cylinderGeometry args={[0.016, 0.022, 0.68, 10]} />
      </mesh>
    </group>
  );
};

/**
 * 6a. Papan Catur 8x8 + Bidak Miniatur 3D matte (untuk Pos Ronda & Warkop).
 */
export const PapanCatur3D: React.FC<Prop3DBaseProps> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => {
  const frameMat = useTwoToneMaterial({ color: '#4d311c' }, []);
  const whitePieceMat = useTwoToneMaterial({ color: '#f2ead8' }, []);
  const blackPieceMat = useTwoToneMaterial({ color: '#262320' }, []);
  const boardTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      const sq = 32;
      for (let r = 0; r < 8; r++) {
        for (let col = 0; col < 8; col++) {
          ctx.fillStyle = (r + col) % 2 === 0 ? '#efe3c6' : '#3a2a1e';
          ctx.fillRect(col * sq, r * sq, sq, sq);
        }
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  const boardMat = useMemo(() => new THREE.MeshBasicMaterial({ map: boardTex }), [boardTex]);
  useEffect(
    () => () => {
      boardMat.dispose();
      boardTex.dispose();
    },
    [boardMat, boardTex],
  );

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      <mesh position={[0, 0.01, 0]} castShadow receiveShadow material={frameMat}>
        <boxGeometry args={[0.38, 0.02, 0.38]} />
      </mesh>
      <mesh
        position={[0, 0.021, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={boardMat}
        ref={(m) => {
          if (m) m.layers.set(NOINK);
        }}
      >
        <planeGeometry args={[0.34, 0.34]} />
      </mesh>
      {[
        [-0.08, -0.09, true],
        [0.04, -0.04, true],
        [-0.02, 0.08, false],
        [0.09, 0.05, false],
      ].map(([px, pz, isW], idx) => (
        <mesh key={idx} position={[px as number, 0.042, pz as number]} castShadow material={isW ? whitePieceMat : blackPieceMat}>
          <cylinderGeometry args={[0.011, 0.015, 0.042, 8]} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * 6b. Kardus Mie Instan 3D matte (cokelat kraft + strip merah-kuning khas warung Indonesia).
 */
export const KardusMie3D: React.FC<Prop3DBaseProps> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => {
  const boxMat = useTwoToneMaterial({ color: '#b5844c' }, []);
  const stripeMat = useTwoToneMaterial({ color: '#c9342c' }, []);
  const tapeMat = useTwoToneMaterial({ color: '#d8be84' }, []);

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      <mesh position={[0, 0.125, 0]} castShadow receiveShadow material={boxMat}>
        <boxGeometry args={[0.34, 0.25, 0.24]} />
      </mesh>
      <mesh position={[0, 0.14, 0.121]} material={stripeMat}>
        <boxGeometry args={[0.3, 0.06, 0.004]} />
      </mesh>
      <mesh position={[0, 0.251, 0]} material={tapeMat}>
        <boxGeometry args={[0.342, 0.004, 0.045]} />
      </mesh>
    </group>
  );
};

/**
 * 7. Megaphone / TOA Tangan 3D matte (corong putih + bibir merah + gagang) untuk pengumuman RT / ronda.
 */
export const MegaphoneToa3D: React.FC<Prop3DBaseProps> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => {
  const bodyMat = useTwoToneMaterial({ color: '#f0eee6' }, []);
  const redMat = useTwoToneMaterial({ color: '#c82e2b' }, []);
  const gripMat = useTwoToneMaterial({ color: '#2b2f38' }, []);

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      {/* Corong menghadap +Z */}
      <mesh position={[0, 0.1, 0.06]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow material={bodyMat}>
        <cylinderGeometry args={[0.105, 0.044, 0.24, 18]} />
      </mesh>
      {/* Lis merah mulut corong */}
      <mesh position={[0, 0.1, 0.18]} castShadow material={redMat}>
        <torusGeometry args={[0.105, 0.008, 8, 18]} />
      </mesh>
      {/* Badan belakang speaker */}
      <mesh position={[0, 0.1, -0.09]} rotation={[Math.PI / 2, 0, 0]} castShadow material={redMat}>
        <cylinderGeometry args={[0.045, 0.042, 0.09, 14]} />
      </mesh>
      {/* Gagang pistol */}
      <mesh position={[0, 0.02, -0.05]} rotation={[0.25, 0, 0]} castShadow material={gripMat}>
        <boxGeometry args={[0.032, 0.12, 0.042]} />
      </mesh>
    </group>
  );
};

/** Bilangan semu-acak 0..1 deterministik (aman untuk Remotion, tanpa Math.random). */
function hash01(n: number): number {
  const s = Math.sin(n * 12.9898 + 4.1414) * 43758.5453;
  return s - Math.floor(s);
}

/** Bungkus teks per kata lalu pilih ukuran font terbesar yang muat di kotak maxW x maxH. */
function fitWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxW: number,
  maxH: number,
  maxSize: number,
  fontFor: (px: number) => string,
  lineHeight = 1.14,
): { lines: string[]; size: number; step: number } {
  const words = text.split(/[ \t\n]+/).filter(Boolean); // spasi tak-putus (\u00a0) tetap satu baris
  let lines: string[] = [];
  let size = maxSize;
  for (; size >= 12; size -= 2) {
    ctx.font = fontFor(size);
    lines = [];
    for (const word of words) {
      const joined = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
      if (lines.length && ctx.measureText(joined).width <= maxW) lines[lines.length - 1] = joined;
      else lines.push(word);
    }
    const widest = Math.max(0, ...lines.map((l) => ctx.measureText(l).width));
    if (widest <= maxW && lines.length * size * lineHeight <= maxH) break;
  }
  size = Math.max(12, size);
  ctx.font = fontFor(size);
  return { lines, size, step: size * lineHeight };
}

function toSrgbTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// Profil putar mangkuk: siluet luar identik BakmieBowl3D. Titik ganda = tepi tajam.
const BOWL_OUTER_PROFILE = [
  [0, 0], [0.04, 0], [0.04, 0], [0.044, 0.018], [0.044, 0.018], [0.0497, 0.018], [0.0497, 0.018], [0.088, 0.08],
].map(([x, y]) => new THREE.Vector2(x, y));
const BOWL_INNER_PROFILE = [
  [0.088, 0.08], [0.083, 0.08], [0.083, 0.08], [0.052, 0.034], [0.042, 0.025], [0.028, 0.0215], [0, 0.021],
].map(([x, y]) => new THREE.Vector2(x, y));

/** Jarak antar mangkuk tumpukan: 4 mangkuk = 3 x 0.052 + 0.0835 = 0.2395 m. */
const BOWL_STACK_PITCH = 0.052;

const BowlShell: React.FC<{ outer: THREE.Material; inner: THREE.Material; rim: THREE.Material }> = ({ outer, inner, rim }) => (
  <>
    <mesh castShadow receiveShadow material={outer}>
      <latheGeometry args={[BOWL_OUTER_PROFILE, 28]} />
    </mesh>
    <mesh receiveShadow material={inner}>
      <latheGeometry args={[BOWL_INNER_PROFILE, 28]} />
    </mesh>
    <mesh position={[0, 0.079, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow material={rim}>
      <torusGeometry args={[0.088, 0.0045, 8, 28]} />
    </mesh>
  </>
);

function useBowlInnerMaterial(bowlColor: string) {
  // Sedikit lebih gelap agar rongga mangkuk terbaca jelas kosong.
  return useTwoToneMaterial({ color: new THREE.Color(bowlColor).multiplyScalar(0.88) }, [bowlColor]);
}

/**
 * Mangkuk bakmie kosong 3D matte: bentuk luar & warna sama dengan `BakmieBowl3D`. Origin di telapak kaki mangkuk.
 */
export const EmptyBowl3D: React.FC<
  Prop3DBaseProps & {
    bowlColor?: string;
    rimColor?: string;
  }
> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, bowlColor = '#f4efe4', rimColor = '#c9473a' }) => {
  const bowlMat = useTwoToneMaterial({ color: bowlColor }, [bowlColor]);
  const innerMat = useBowlInnerMaterial(bowlColor);
  const rimMat = useTwoToneMaterial({ color: rimColor }, [rimColor]);

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      <BowlShell outer={bowlMat} inner={innerMat} rim={rimMat} />
    </group>
  );
};

/**
 * Tumpukan mangkuk kosong 3D matte. Origin di kaki mangkuk terbawah; default 4 mangkuk = 0.185 x 0.185 x 0.24 m.
 */
export const BowlStack3D: React.FC<
  Prop3DBaseProps & {
    count?: number;
    bowlColor?: string;
    rimColor?: string;
    /** Tambah sedikit noda kuah cokelat (posisi deterministik). */
    dirty?: boolean;
  }
> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  count = 4,
  bowlColor = '#f4efe4',
  rimColor = '#c9473a',
  dirty = false,
}) => {
  const bowlMat = useTwoToneMaterial({ color: bowlColor }, [bowlColor]);
  const innerMat = useBowlInnerMaterial(bowlColor);
  const rimMat = useTwoToneMaterial({ color: rimColor }, [rimColor]);
  const stainMat = useTwoToneMaterial({ color: '#b08a5c' }, []);
  const n = Math.max(1, Math.floor(count));

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      {Array.from({ length: n }, (_, i) => {
        const isTop = i === n - 1;
        // Goyangan tumpukan kecil (maks. 1.5 mm) supaya tidak terlihat seperti hasil salinan mesin.
        const dx = i === 0 ? 0 : (hash01(i + 1) - 0.5) * 0.003;
        const dz = i === 0 ? 0 : (hash01(i + 21) - 0.5) * 0.003;
        return (
          <group key={i} position={[dx, i * BOWL_STACK_PITCH, dz]}>
            <BowlShell outer={bowlMat} inner={innerMat} rim={rimMat} />
            {/* Dudukan di dalam mangkuk bawah: kaki mangkuk di atasnya benar-benar bertumpu */}
            {!isTop ? (
              <mesh position={[0, BOWL_STACK_PITCH - 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={innerMat}>
                <circleGeometry args={[0.0645, 28]} />
              </mesh>
            ) : null}
            {dirty
              ? [0, 1].map((k) => {
                  // Lelehan tipis mengikuti dinding kerucut mangkuk, 1.2 mm di luar permukaan.
                  const top = 0.075;
                  const len = 0.011 + hash01(i * 7 + k + 3) * 0.014;
                  const radiusAt = (y: number) => 0.0497 + ((y - 0.018) / 0.062) * 0.0383 + 0.0012;
                  const theta = k * Math.PI + (hash01(i * 5 + k + 40) - 0.5) * 2.2;
                  return (
                    <mesh key={k} position={[0, top - len / 2, 0]} receiveShadow material={stainMat}>
                      <cylinderGeometry
                        args={[radiusAt(top), radiusAt(top - len), len, 4, 1, true, theta, 0.09 + hash01(i * 3 + k + 60) * 0.1]}
                      />
                    </mesh>
                  );
                })
              : null}
            {dirty && isTop ? (
              <mesh position={[0.004, 0.0262, -0.003]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={stainMat}>
                <circleGeometry args={[0.034, 20]} />
              </mesh>
            ) : null}
          </group>
        );
      })}
    </group>
  );
};

const BASIN_OUTER_PROFILE = [
  [0, 0], [0.21, 0], [0.21, 0], [0.286, 0.326],
].map(([x, y]) => new THREE.Vector2(x, y));
const BASIN_INNER_PROFILE = [
  [0.286, 0.326], [0.274, 0.326], [0.274, 0.326], [0.205, 0.02], [0.205, 0.02], [0, 0.02],
].map(([x, y]) => new THREE.Vector2(x, y));

/** Gumpalan busa: sebaran sudut emas, selalu di dalam dinding baskom dan di bawah bibir. */
const BASIN_FOAM = Array.from({ length: 24 }, (_, i) => {
  const r = 0.042 + hash01(i + 11) * 0.02;
  const dist = Math.sqrt((i + 0.5) / 24) * (0.246 - r);
  const a = i * 2.39996;
  return { x: Math.cos(a) * dist, z: Math.sin(a) * dist, r, sy: 0.75 + hash01(i + 71) * 0.4, phase: hash01(i + 91) * Math.PI * 2 };
});

/**
 * Baskom cuci 3D plastik matte berisi busa. Origin di lantai, radius luar 0.30 m, bibir atas 0.34 m.
 * `frame` opsional: busa naik-turun 3 mm dengan siklus 90 frame (loop mulus).
 */
export const WashBasin3D: React.FC<
  Prop3DBaseProps & {
    basinColor?: string;
    foamColor?: string;
    frame?: number;
  }
> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  basinColor = '#7d92a3',
  foamColor = '#e9ebe6',
  frame = 0,
}) => {
  const basinMat = useTwoToneMaterial({ color: basinColor }, [basinColor]);
  const waterMat = useTwoToneMaterial({ color: '#b9c8cd' }, []);
  const foamMat = useTwoToneMaterial({ color: foamColor }, [foamColor]);
  const t = (frame / 90) * Math.PI * 2;

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      <mesh castShadow receiveShadow material={basinMat}>
        <latheGeometry args={[BASIN_OUTER_PROFILE, 40]} />
      </mesh>
      <mesh receiveShadow material={basinMat}>
        <latheGeometry args={[BASIN_INNER_PROFILE, 40]} />
      </mesh>
      {/* Bibir gulung */}
      <mesh position={[0, 0.326, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow material={basinMat}>
        <torusGeometry args={[0.286, 0.014, 10, 40]} />
      </mesh>
      {/* Rusuk penguat badan */}
      <mesh position={[0, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow material={basinMat}>
        <torusGeometry args={[0.2496, 0.005, 6, 40]} />
      </mesh>
      {/* Air sabun */}
      <mesh position={[0, 0.235, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={waterMat}>
        <circleGeometry args={[0.253, 40]} />
      </mesh>
      {BASIN_FOAM.map((b, i) => (
        <mesh
          key={i}
          position={[b.x, 0.242 + Math.sin(t + b.phase) * 0.003, b.z]}
          scale={[1, b.sy, 1]}
          castShadow
          receiveShadow
          material={foamMat}
        >
          <sphereGeometry args={[b.r, 14, 10]} />
        </mesh>
      ))}
    </group>
  );
};

function makeChalkTexture(
  title: string,
  subtitle: string | undefined,
  aspect: number,
  boardColor: string,
  chalkColor: string,
): THREE.CanvasTexture {
  const w = aspect >= 1 ? 1024 : Math.round(1024 * aspect);
  const h = aspect >= 1 ? Math.round(1024 / aspect) : 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  // Lapisan kapur terpisah agar butiran kapur tidak melubangi papan.
  const layer = document.createElement('canvas');
  layer.width = w;
  layer.height = h;
  const ctx = canvas.getContext('2d');
  const chalk = layer.getContext('2d');
  if (ctx && chalk) {
    ctx.fillStyle = boardColor;
    ctx.fillRect(0, 0, w, h);
    // Bekas hapusan kapur yang samar
    ctx.strokeStyle = chalkColor;
    ctx.globalAlpha = 0.03;
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      ctx.lineWidth = h * (0.05 + hash01(i + 5) * 0.08);
      const y = h * hash01(i + 15);
      const x = w * hash01(i + 25) * 0.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w * 0.4, y - h * 0.08);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    chalk.fillStyle = chalkColor;
    chalk.strokeStyle = chalkColor;
    chalk.lineJoin = 'round';
    chalk.textAlign = 'center';
    chalk.textBaseline = 'middle';
    const font = (px: number) => `700 ${px}px "Segoe Print", "Comic Sans MS", "Chalkboard SE", cursive, sans-serif`;
    const maxW = w * 0.88;
    const block = (text: string, centerY: number, maxH: number, maxSize: number) => {
      const fit = fitWrappedText(chalk, text, maxW, maxH, maxSize, font);
      chalk.lineWidth = fit.size * 0.035;
      fit.lines.forEach((line, i) => {
        const y = centerY + (i - (fit.lines.length - 1) / 2) * fit.step;
        chalk.fillText(line, w / 2, y);
        chalk.strokeText(line, w / 2, y);
      });
    };
    block(title, subtitle ? h * 0.37 : h * 0.5, subtitle ? h * 0.56 : h * 0.84, h * 0.5);
    if (subtitle) block(subtitle, h * 0.8, h * 0.26, h * 0.2);

    // Butiran kapur halus
    chalk.globalCompositeOperation = 'destination-out';
    chalk.globalAlpha = 0.5;
    for (let i = 0; i < 2600; i++) {
      const s = 1 + hash01(i + 3000) * 2;
      chalk.fillRect(hash01(i + 100) * w, hash01(i + 9000) * h, s, s);
    }
    ctx.drawImage(layer, 0, 0);
  }
  return toSrgbTexture(canvas);
}

/**
 * Papan kapur kecil 3D berbingkai kayu tipis; teks menghadap +Z di layer `NOINK`. Origin di tengah papan
 * (tepi bawah = `-height / 2`), sama seperti `DiegeticNote3D`.
 */
export const ChalkSign3D: React.FC<
  Prop3DBaseProps & {
    title: string;
    subtitle?: string;
    width?: number;
    height?: number;
    /** 'stand' = kaki penyangga belakang, 'hang' = tali gantung, 'none' = papan saja. */
    mount?: 'none' | 'stand' | 'hang';
    frameColor?: string;
    boardColor?: string;
    chalkColor?: string;
  }
> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  title,
  subtitle,
  width = 0.34,
  height = 0.19,
  mount = 'none',
  frameColor = '#8a5f3c',
  boardColor = '#26302c',
  chalkColor = '#f1ecdd',
}) => {
  const bar = 0.012;
  const faceW = width - bar * 2;
  const faceH = height - bar * 2;
  const frameMat = useTwoToneMaterial({ color: frameColor }, [frameColor]);
  const boardMat = useTwoToneMaterial({ color: boardColor }, [boardColor]);
  const ropeMat = useTwoToneMaterial({ color: '#6b563f' }, []);
  const tex = useMemo(
    () => makeChalkTexture(title, subtitle, faceW / faceH, boardColor, chalkColor),
    [title, subtitle, faceW, faceH, boardColor, chalkColor],
  );
  const faceMat = useMemo(() => new THREE.MeshBasicMaterial({ map: tex }), [tex]);

  useEffect(
    () => () => {
      faceMat.dispose();
      tex.dispose();
    },
    [faceMat, tex],
  );

  const ropeDx = width * 0.36;
  const ropeDy = 0.08;

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      <mesh castShadow receiveShadow material={boardMat}>
        <boxGeometry args={[faceW, faceH, 0.008]} />
      </mesh>
      {[-1, 1].map((s) => (
        <React.Fragment key={s}>
          <mesh position={[0, (s * (height - bar)) / 2, 0]} castShadow receiveShadow material={frameMat}>
            <boxGeometry args={[width, bar, 0.016]} />
          </mesh>
          <mesh position={[(s * (width - bar)) / 2, 0, 0]} castShadow receiveShadow material={frameMat}>
            <boxGeometry args={[bar, faceH, 0.016]} />
          </mesh>
        </React.Fragment>
      ))}
      <mesh
        position={[0, 0, 0.0052]}
        material={faceMat}
        ref={(m) => {
          if (m) m.layers.set(NOINK);
        }}
      >
        <planeGeometry args={[faceW, faceH]} />
      </mesh>
      {mount === 'stand' ? (
        <mesh
          position={[0, -height * 0.1, -0.012 - height * 0.15]}
          rotation={[Math.atan2(0.3, 0.8), 0, 0]}
          castShadow
          receiveShadow
          material={frameMat}
        >
          <boxGeometry args={[0.022, height * Math.hypot(0.8, 0.3), 0.008]} />
        </mesh>
      ) : null}
      {mount === 'hang'
        ? [-1, 1].map((s) => (
            <mesh
              key={s}
              position={[(s * ropeDx) / 2, height / 2 + ropeDy / 2, 0]}
              rotation={[0, 0, s * Math.atan2(ropeDx, ropeDy)]}
              castShadow
              material={ropeMat}
            >
              <cylinderGeometry args={[0.0022, 0.0022, Math.hypot(ropeDx, ropeDy), 6]} />
            </mesh>
          ))
        : null}
    </group>
  );
};

/** Pasangan [latar, siluet] thumbnail: krem, navy, cokelat. */
const PHONE_THUMB_COLORS: ReadonlyArray<readonly [string, string]> = [
  ['#5d6f86', '#ead9b8'],
  ['#d9c39a', '#263650'],
  ['#c9d0cf', '#7a4f32'],
];

function makePhoneScreenTexture(
  title: string,
  subtitle: string | undefined,
  thumbs: number,
  accentColor: string,
  screenColor: string,
  inkColor: string,
): THREE.CanvasTexture {
  // Aspek 1:2 persis sama dengan bidang layar 0.066 x 0.132 m.
  const w = 768;
  const h = 1536;
  const pad = 52;
  const inner = w - pad * 2;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = screenColor;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = accentColor;
    ctx.fillRect(0, 0, w, 120);

    const thumbH = 470;
    const thumbY = h - pad - 40 - thumbH;
    const textTop = 176;
    const textBottom = thumbs > 0 ? thumbY - 48 : h - 120;
    const textH = textBottom - textTop;
    const font = (weight: number) => (px: number) => `${weight} ${px}px system-ui, Segoe UI, sans-serif`;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = inkColor;
    const head = fitWrappedText(ctx, title, inner, subtitle ? textH * 0.62 : textH, 150, font(900));
    head.lines.forEach((line, i) => ctx.fillText(line, pad, textTop + (i + 0.5) * head.step));
    if (subtitle) {
      const lineY = textTop + head.lines.length * head.step + 30;
      ctx.fillStyle = accentColor;
      ctx.fillRect(pad, lineY, 132, 12);
      ctx.fillStyle = inkColor;
      const subTop = lineY + 42;
      const sub = fitWrappedText(ctx, subtitle, inner, textBottom - subTop, 78, font(700), 1.2);
      sub.lines.forEach((line, i) => ctx.fillText(line, pad, subTop + (i + 0.5) * sub.step));
    }

    const gap = 24;
    const tw = thumbs > 0 ? (inner - gap * (thumbs - 1)) / thumbs : 0;
    for (let i = 0; i < thumbs; i++) {
      const [bg, person] = PHONE_THUMB_COLORS[i];
      const x = pad + i * (tw + gap);
      const cx = x + tw / 2;
      const headR = Math.min(tw * 0.23, 84);
      const headY = thumbY + thumbH * 0.4;
      const shoulderY = headY + headR * 1.25;
      const shoulderW = headR * 1.85;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, thumbY, tw, thumbH, 32);
      ctx.clip();
      ctx.fillStyle = bg;
      ctx.fillRect(x, thumbY, tw, thumbH);
      ctx.fillStyle = person;
      ctx.beginPath();
      ctx.arc(cx, headY, headR, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(cx - shoulderW, shoulderY, shoulderW * 2, thumbH, headR * 0.95);
      ctx.fill();
      ctx.restore();
    }
  }
  return toSrgbTexture(canvas);
}

/**
 * Ponsel 3D matte dengan layar potret bertekstur (teks + thumbnail siluet polos, tanpa logo aplikasi).
 * Bodi sama dengan `Phone3D` (0.074 x 0.148 x 0.009 m), origin di tengah, layar menghadap +Z.
 */
export const PhoneScreen3D: React.FC<
  Prop3DBaseProps & {
    title: string;
    subtitle?: string;
    /** Jumlah kotak thumbnail polos (0 sampai 3). */
    thumbs?: number;
    accentColor?: string;
    bodyColor?: string;
    screenColor?: string;
    inkColor?: string;
  }
> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  title,
  subtitle,
  thumbs = 0,
  accentColor = '#c9473a',
  bodyColor = '#242933',
  screenColor = '#e9dfcd',
  inkColor = '#1f2430',
}) => {
  const bodyMat = useTwoToneMaterial({ color: bodyColor }, [bodyColor]);
  const thumbCount = Math.max(0, Math.min(3, Math.floor(thumbs)));
  const tex = useMemo(
    () => makePhoneScreenTexture(title, subtitle, thumbCount, accentColor, screenColor, inkColor),
    [title, subtitle, thumbCount, accentColor, screenColor, inkColor],
  );
  const screenMat = useMemo(() => new THREE.MeshBasicMaterial({ map: tex }), [tex]);

  useEffect(
    () => () => {
      screenMat.dispose();
      tex.dispose();
    },
    [screenMat, tex],
  );

  return (
    <group position={position} rotation={rotation} scale={normalizeScale(scale)}>
      <mesh castShadow receiveShadow material={bodyMat}>
        <boxGeometry args={[0.074, 0.148, 0.009]} />
      </mesh>
      <mesh
        position={[0, 0.002, 0.0052]}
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
