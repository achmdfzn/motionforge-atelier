import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import * as THREE from 'three';
import { LIGHTS, cameraRelativeSun, snapShadowTarget, sunPosition } from '../engine/stage/lights';
import { MATTE_LUM_MAX, cardShade, clampMatteLuminance, twoTone } from '../engine/stage/shade';
import { DEFAULT_POST, POST_HYBRID_25D } from '../engine/post/PostStack';
import { RefBloomPass } from '../engine/post/passes';
import { sunAnchorAt } from '../productions/charlab/Turntable360Production';
import type { Vec3 } from '../engine/core/easing';

type FakeShader = { uniforms: Record<string, unknown>; vertexShader: string; fragmentShader: string };

/** Jalankan onBeforeCompile pada sumber shader Three.js asli (tanpa GPU). */
const compile = (mat: THREE.Material, lib: { vertexShader: string; fragmentShader: string }): FakeShader => {
  const shader: FakeShader = { uniforms: {}, vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader };
  mat.onBeforeCompile(shader as never, null as never);
  return shader;
};

const luminance = (c: readonly number[]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

test('matte: putih di bawah matahari tidak menembus ambang bloom di semua preset (depth.md 3.1/6.4)', () => {
  let noonExceeded = false;
  for (const [id, light] of Object.entries(LIGHTS)) {
    const raw: [number, number, number] = [light.tone.lit[0] * 1.03, light.tone.lit[1] * 1.02, light.tone.lit[2]];
    if (id === 'noon' && luminance(raw) > 1) noonExceeded = true;
    const c = clampMatteLuminance(raw);
    for (const post of [DEFAULT_POST, POST_HYBRID_25D]) assert.ok(luminance(c) < post.bloom.threshold, id);
    // Rona tidak bergeser: rasio antar-kanal tetap.
    assert.ok(Math.abs(c[0] / c[2] - raw[0] / raw[2]) < 1e-9, id);
  }
  assert.ok(noonExceeded, 'tanpa clamp, putih pada noon memang > 1.0 (alasan clamp ini ada)');
  assert.deepEqual(clampMatteLuminance([0.6, 0.5, 0.4]), [0.6, 0.5, 0.4], 'warna di bawah ambang tidak berubah');
});

test('shader twoTone/cardShade: semua tambalan string masih cocok dengan ShaderChunk Three.js terpasang', () => {
  const lam = compile(twoTone(new THREE.MeshLambertMaterial()), THREE.ShaderLib.lambert).fragmentShader;
  const pho = compile(twoTone(new THREE.MeshPhongMaterial()), THREE.ShaderLib.phong).fragmentShader;
  for (const src of [lam, pho]) {
    assert.ok(src.includes('uniform float uLocalLight;'));
    assert.ok(src.includes('sunVisSet = 1'));
    assert.ok(src.includes(`${MATTE_LUM_MAX.toFixed(4)} / max( dot( baseLit`), 'clamp luminans GLSL = konstanta JS');
  }
  assert.ok(!lam.includes('directSpecular = vec3( 0.0 )'));
  assert.ok(pho.includes('if ( shininess <= 1.0 )'));

  const card = compile(cardShade(new THREE.MeshLambertMaterial()), THREE.ShaderLib.lambert);
  assert.ok(card.vertexShader.includes('vCardViewDir = normalize'));
  assert.ok(card.fragmentShader.includes('* 0.55 + 0.45'), 'wrapped lambert kartu aktif');
  assert.ok(card.fragmentShader.includes('vec3 outgoingLight = diffuseColor.rgb * uCharTint;'));
  assert.ok(!card.fragmentShader.includes('vec3 outgoingLight = reflectedLight'), 'outgoingLight bawaan terganti');
});

test('RefBloomPass: rantai mip sama di semua resolusi 9:16 dan identik dengan bawaan pada tinggi 1920', () => {
  const pass = new RefBloomPass(new THREE.Vector2(1080, 1920), 0.35, 0.6, 1);
  const size = () => {
    const rt = (pass as unknown as { renderTargetBright: THREE.WebGLRenderTarget }).renderTargetBright;
    return [rt.width, rt.height];
  };
  for (const [w, h] of [[1080, 1920], [378, 672], [540, 960], [1440, 2560]]) {
    pass.setSize(w, h);
    assert.deepEqual(size(), [540, 960], `${w}x${h}`);
  }
  pass.setSize(1920, 1080);
  assert.equal(size()[1], 960);
  assert.ok(Math.abs(size()[0] / size()[1] - 16 / 9) < 0.01);
  pass.dispose();
});

test('snapShadowTarget: koordinat bayangan terkunci ke kisi texel kamera bayangan Three.js, geser <= setengah texel', () => {
  for (const light of Object.values(LIGHTS)) {
    const { range } = light.shadow;
    const texel = (2 * range) / 2048;
    const off = sunPosition(light.key.azimuth, light.key.elevation, 55);
    for (const t of [[0, 0, 0], [-14.83, 0, 12.3], [109.123, 0, -20.777], [3.0001, 0, 7.4242]] as Vec3[]) {
      const s = snapShadowTarget(t, off, range, 2048);
      const cam = new THREE.OrthographicCamera();
      cam.position.set(s[0] + off[0], s[1] + off[1], s[2] + off[2]);
      cam.lookAt(...s);
      cam.updateMatrixWorld();
      const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
      const up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
      for (const axis of [right, up]) {
        const q = axis.dot(new THREE.Vector3(...s)) / texel;
        assert.ok(Math.abs(q - Math.round(q)) < 1e-3, `${light.id}: ${q}`);
        assert.ok(Math.abs(axis.dot(new THREE.Vector3(...s).sub(new THREE.Vector3(...t)))) <= texel / 2 + 1e-9);
      }
    }
  }
  // Matahari tepat di zenit: basis tak terdefinisi, target dikembalikan apa adanya (tanpa NaN).
  assert.deepEqual(snapShadowTarget([1, 0, 2], [0, 55, 0], 16, 2048), [1, 0, 2]);
});

test('cameraRelativeSun: matahari ikut berputar 1:1 dengan kamera, karena itu shot bergerak butuh sunAnchor', () => {
  const dir = (pos: Vec3) => {
    const s = cameraRelativeSun(pos, [0, 1, 0], LIGHTS.amber.key.azimuth, LIGHTS.amber.key.elevation, 55);
    return (Math.atan2(s[0], s[2]) * 180) / Math.PI;
  };
  const a = (20 * Math.PI) / 180;
  const raw = Math.abs(dir([0, 1, 5]) - dir([5 * Math.sin(a), 1, 5 * Math.cos(a)]));
  const delta = Math.min(raw, 360 - raw);
  assert.ok(Math.abs(delta - 20) < 1e-6, `orbit 20 derajat memutar matahari ${delta}`);
});

test('shader sunVis: dua directional light berbayangan tetap satu deklarasi dShadow (loop Three.js ditempel tanpa kurung)', () => {
  const unroll = /#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;
  const cases: [THREE.Material, { vertexShader: string; fragmentShader: string }][] = [
    [twoTone(new THREE.MeshLambertMaterial()), THREE.ShaderLib.lambert],
    [twoTone(new THREE.MeshPhongMaterial()), THREE.ShaderLib.phong],
    [cardShade(new THREE.MeshLambertMaterial()), THREE.ShaderLib.lambert],
  ];
  for (const [mat, lib] of cases) {
    const src = compile(mat, lib)
      .fragmentShader.replace(/NUM_DIR_LIGHTS/g, '2')
      .replace(unroll, (_m, a: string, b: string, body: string) => {
        let out = '';
        for (let i = Number(a); i < Number(b); i++) out += body.replace(/\[\s*i\s*\]/g, `[ ${i} ]`);
        return out;
      });
    assert.equal(src.match(/float dShadow\b/g)?.length, 1, 'deklarasi ganda = galat GLSL');
    assert.equal(src.match(/\bdShadow = \( directLight/g)?.length, 2, 'kedua lampu tetap menghitung bayangannya');
    assert.ok(src.indexOf('float dShadow') < src.indexOf('dShadow = ( directLight'));
  }
});

test('Turntable360: arah matahari amber diam di dalam shot, dan anchor benar-benar dipasang ke <Stage>', () => {
  const azimuth = (f: number) => {
    const p = sunAnchorAt(f);
    const s = cameraRelativeSun(p.pos, p.look, LIGHTS.amber.key.azimuth, LIGHTS.amber.key.elevation, 55);
    return Math.atan2(s[0] - p.look[0], s[2] - p.look[2]);
  };
  for (const [from, to] of [[0, 120], [120, 148], [148, 180]]) {
    for (let f = from; f < to; f++) assert.equal(azimuth(f), azimuth(from), `matahari bergeser di f${f}`);
  }
  const src = readFileSync(join(process.cwd(), 'productions/charlab/Turntable360Production.tsx'), 'utf8');
  assert.match(src, /<Stage [^>]*sunAnchor=\{sunAnchorAt\(frame\)\}/);
});

test('kamera semua produksi ber-<Stage>: far melewati kubah langit radius 400 m (langit tidak terpotong)', () => {
  const root = join(process.cwd(), 'productions');
  let checked = 0;
  for (const rel of readdirSync(root, { recursive: true }) as string[]) {
    if (!rel.endsWith('.tsx')) continue;
    const src = readFileSync(join(root, rel), 'utf8');
    if (!src.includes('<Stage')) continue;
    for (const m of src.matchAll(/camera=\{\{[^}]*\bfar: ?(\d+)/g)) {
      checked++;
      assert.ok(Number(m[1]) >= 420, `${rel}: far ${m[1]} memotong langit`);
    }
  }
  assert.ok(checked >= 10, `hanya ${checked} kamera terbaca`);
});
