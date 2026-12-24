import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3 } from '../core/easing';
import { NOINK } from '../post/layers';
import { LightPreset, cameraRelativeSun, snapShadowTarget, sunPosition } from './lights';
import { syncShadeUniforms, twoTone } from './shade';

const skyVert = /* glsl */ `
varying vec3 vDir;
void main() {
  // Kubah selalu berpusat di kamera: elevasi 0 derajat = horizon sebenarnya di posisi/ketinggian kamera mana pun.
  vDir = position;
  gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
}`;

const skyFrag = /* glsl */ `
uniform vec3 c0;
uniform vec3 c1;
uniform vec3 c2;
uniform vec3 c3;
uniform vec3 uElev;
varying vec3 vDir;
void main() {
  float el = asin(clamp(normalize(vDir).y, -1.0, 1.0));
  vec3 c = mix(c0, c1, smoothstep(0.0, uElev.x, el));
  c = mix(c, c2, smoothstep(uElev.x, uElev.y, el));
  c = mix(c, c3, smoothstep(uElev.y, uElev.z, el));
  gl_FragColor = vec4(c, 1.0);
}`;

/** Kubah langit 4-stop berdasarkan elevasi (derajat), di layer NOINK agar tidak memicu ink outline. */
export const Sky: React.FC<{ light: LightPreset }> = ({ light }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(
    () => ({
      c0: { value: new THREE.Color(light.sky.stops[0]) },
      c1: { value: new THREE.Color(light.sky.stops[1]) },
      c2: { value: new THREE.Color(light.sky.stops[2]) },
      c3: { value: new THREE.Color(light.sky.stops[3]) },
      uElev: {
        value: new THREE.Vector3(
          ...((light.sky.elevations.map((d) => (d * Math.PI) / 180)) as [number, number, number]),
        ),
      },
    }),
    [],
  );

  uniforms.c0.value.set(light.sky.stops[0]);
  uniforms.c1.value.set(light.sky.stops[1]);
  uniforms.c2.value.set(light.sky.stops[2]);
  uniforms.c3.value.set(light.sky.stops[3]);
  uniforms.uElev.value.set(
    (light.sky.elevations[0] * Math.PI) / 180,
    (light.sky.elevations[1] * Math.PI) / 180,
    (light.sky.elevations[2] * Math.PI) / 180,
  );

  useEffect(() => {
    meshRef.current?.layers.set(NOINK);
  }, []);

  return (
    <mesh
      ref={(m) => {
        meshRef.current = m;
        if (m) m.layers.set(NOINK);
      }}
      renderOrder={-1}
      frustumCulled={false}
    >
      <sphereGeometry args={[400, 24, 16]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        fog={false}
        uniforms={uniforms}
        vertexShader={skyVert}
        fragmentShader={skyFrag}
      />
    </mesh>
  );
};

/** Helper hook untuk membuat MeshLambertMaterial two-tone yang aman di-dispose otomatis. */
export function useTwoToneMaterial(params: THREE.MeshLambertMaterialParameters, deps: React.DependencyList = []) {
  const mat = useMemo(() => twoTone(new THREE.MeshLambertMaterial(params)), deps);
  useEffect(() => () => mat.dispose(), [mat]);
  return mat;
}

const SHADOW_MAP_SIZE = 2048;

export type StageProps = {
  light: LightPreset;
  ground?: string;
  groundMap?: THREE.Texture | null;
  /** Tampilkan bidang tanah tak terhingga di y=0 (default true; matikan bila set 3D sudah punya lantai penuh). */
  showGround?: boolean;
  /** Posisi kamera & target saat ini (opsional; dipakai jika preset key.cameraRelative = true). */
  camPos?: Vec3;
  camLook?: Vec3;
  /**
   * Pose acuan arah matahari untuk preset `cameraRelative` (mis. pose awal shot). Tanpa ini matahari ikut berputar
   * bersama kamera di tengah shot; arah matahari hanya boleh berubah pada hard cut.
   */
  sunAnchor?: { pos: Vec3; look: Vec3 };
  /** Ukuran setengah frustum bayangan matahari dalam meter. */
  shadowRange?: number;
  children?: React.ReactNode;
};

/**
 * Panggung dasar: langit 4-stop, kabut horizon, matahari dengan shadow map, uniform two-tone,
 * dan lantai berbayangan two-tone. Set spesifik produksi masuk sebagai children.
 */
export const Stage: React.FC<StageProps> = ({
  light,
  ground = '#d9c59b',
  groundMap = null,
  showGround = true,
  camPos,
  camLook,
  sunAnchor,
  shadowRange,
  children,
}) => {
  const { camera } = useThree();

  // Pastikan kamera selalu melihat layer NOINK walau scene dirender tanpa <PostStack />.
  useLayoutEffect(() => {
    camera.layers.enable(NOINK);
  }, [camera]);

  // Sinkronkan uniform two-tone & cardShade sebelum frame dirender.
  syncShadeUniforms(light);

  const sunPos = sunAnchor?.pos ?? camPos;
  const sunLook = sunAnchor?.look ?? camLook;
  let sunOffset = sunPosition(light.key.azimuth, light.key.elevation, 55);
  if (light.key.cameraRelative && sunPos && sunLook) {
    const abs = cameraRelativeSun(sunPos, sunLook, light.key.azimuth, light.key.elevation, 55);
    sunOffset = [abs[0] - sunLook[0], abs[1], abs[2] - sunLook[2]];
  }
  const range = shadowRange ?? light.shadow.range;
  const [tx, ty, tz] = snapShadowTarget([camLook?.[0] ?? 0, 0, camLook?.[2] ?? 0], sunOffset, range, SHADOW_MAP_SIZE);
  const sun: Vec3 = [tx + sunOffset[0], ty + sunOffset[1], tz + sunOffset[2]];
  const fillPos: Vec3 = [tx - (sun[0] - tx), 14, tz - (sun[2] - tz)];

  const keyRef = useRef<THREE.DirectionalLight>(null);
  const fillRef = useRef<THREE.DirectionalLight>(null);

  const groundMat = useTwoToneMaterial(
    { color: groundMap ? '#ffffff' : ground, ...(groundMap ? { map: groundMap } : {}) },
    [ground, groundMap],
  );

  // useLayoutEffect berjalan sebelum ManualFrameRenderer (@remotion/three) memanggil advance(),
  // sehingga target bayangan & frustum ortografis selalu sinkron di frame yang sama (nol lag 1-frame).
  useLayoutEffect(() => {
    const dir = keyRef.current;
    if (dir) {
      dir.target.position.set(tx, ty, tz);
      dir.target.updateMatrixWorld();
      const sc = dir.shadow.camera;
      sc.left = -range;
      sc.right = range;
      sc.top = range;
      sc.bottom = -range;
      sc.updateProjectionMatrix();
    }
    const fill = fillRef.current;
    if (fill) {
      fill.target.position.set(tx, ty, tz);
      fill.target.updateMatrixWorld();
    }
  }, [tx, ty, tz, range]);

  return (
    <>
      <color attach="background" args={[light.sky.stops[0]]} />
      <fog attach="fog" args={[light.fog.color, light.fog.near, light.fog.far]} />
      <Sky light={light} />
      <ambientLight color={light.ambient.color} intensity={light.ambient.intensity} />
      <directionalLight
        ref={keyRef}
        castShadow
        color={light.key.color}
        intensity={light.key.intensity}
        position={sun}
        shadow-mapSize-width={SHADOW_MAP_SIZE}
        shadow-mapSize-height={SHADOW_MAP_SIZE}
        shadow-camera-near={1}
        shadow-camera-far={160}
        shadow-camera-left={-range}
        shadow-camera-right={range}
        shadow-camera-top={range}
        shadow-camera-bottom={-range}
        shadow-bias={light.shadow.bias}
        shadow-normalBias={light.shadow.normalBias}
        shadow-radius={light.shadow.radius ?? 3.0}
      />
      <directionalLight ref={fillRef} color={light.fill.color} intensity={light.fill.intensity} position={fillPos} />
      {showGround ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow material={groundMat}>
          <planeGeometry args={[600, 600]} />
        </mesh>
      ) : null}
      {children}
    </>
  );
};
