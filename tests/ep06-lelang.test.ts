import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  CAST_PRESETS,
  CAT_PRESETS,
  ACTOR_H,
  ACTOR_SOLE_Y,
  ACTOR_W,
  actorHandPoint,
  boxFromCenter,
  checkBillboardSweep,
  checkPropOverlap,
  checkSafeFraming,
  checkScreenOcclusion,
  drawActor,
  drawCat,
  kickOffset,
  projectPoint,
  sampleCamera,
  seatCardPos,
  type FramingSubject,
  type NamedBox,
  type Vec3,
} from '../engine';
import { ACTORS, actorPositionAt, oyenPoseAt, poseFor, setStateAt } from '../productions/ep06-lelang-laptop-utoh/cast';
import { EP06_SPOTS } from '../productions/ep06-lelang-laptop-utoh/set';
import { CAMS, DOF, KICKS, SHOTS, TOTAL_FRAMES } from '../productions/ep06-lelang-laptop-utoh/shots';
import { EP06_LOOP_CUT_FRAME, VOICE_LINES } from '../productions/ep06-lelang-laptop-utoh/words';

const WARKOP_BOXES: NamedBox[] = JSON.parse(
  readFileSync(join(process.cwd(), 'public/sets/warkop.boxes.json'), 'utf8'),
).boxes;
const FURNITURE_OBSTACLES = WARKOP_BOXES.filter((b) =>
  /WK_Table|WK_Bench|WK_Stool|WK_CounterTop|WK_CounterBody/.test(b.name),
);

test('EP06 Cinema Camera v4.5: durasi kelipatan 90f, seamless loop f1799===f0, DOF aktif, & snap15hz', () => {
  assert.equal(TOTAL_FRAMES, 1800);
  assert.equal(TOTAL_FRAMES % 90, 0);
  assert.ok(SHOTS.length >= 18, `harus punya >= 18 sub-shot dinamis, dapat ${SHOTS.length}`);

  // 1. Kamera seamless loop f1799 === f0
  const cam0 = sampleCamera(CAMS, 0);
  const camEnd = sampleCamera(CAMS, TOTAL_FRAMES - 1);
  for (let i = 0; i < 3; i++) {
    assert.ok(Math.abs(cam0.pos[i] - camEnd.pos[i]) < 1e-4, `cam pos[${i}] tidak cocok saat loop`);
    assert.ok(Math.abs(cam0.look[i] - camEnd.look[i]) < 1e-4, `cam look[${i}] tidak cocok saat loop`);
  }
  assert.ok(Math.abs(cam0.fov - camEnd.fov) < 1e-4);

  // 2. Prop state seamless loop f1799 === f0
  const st0 = setStateAt(0);
  const stEnd = setStateAt(TOTAL_FRAMES - 1);
  assert.equal(stEnd.showOyenCode, st0.showOyenCode);
  assert.equal(stEnd.oyenOfferT, st0.oyenOfferT);
  assert.equal(stEnd.boardTitle, st0.boardTitle);
  assert.equal(stEnd.boardSubtitle, st0.boardSubtitle);
  assert.ok(Math.abs(stEnd.laptopLiftY - st0.laptopLiftY) < 1e-4);

  // 2b. Bang Utoh pose seamless loop f1799 -> f0 (D11)
  const utoh0 = poseFor('bangUtoh', 0, cam0.pos)!;
  const utohEnd = poseFor('bangUtoh', TOTAL_FRAMES - 1, camEnd.pos)!;
  assert.equal(utohEnd.face, utoh0.face);
  assert.equal(utohEnd.yawDeg, utoh0.yawDeg);
  assert.equal(utohEnd.leftArm, utoh0.leftArm);
  assert.equal(utohEnd.rightArm, utoh0.rightArm);
  assert.ok(Math.abs((utohEnd.lean ?? 0) - (utoh0.lean ?? 0)) < 0.05);

  // 3. Semua shot wajib mengaktifkan DOF LensPass (blur * 14 > 0.25)
  for (const s of SHOTS) {
    const blur = DOF[s.id] ?? 0;
    assert.ok(blur * 14 > 0.25, `DOF shot ${s.id} mati (blur=${blur})`);
  }

  // 4. Semua KICKS memakai mode snap15hz & fovPunch negatif
  assert.ok(KICKS.length >= 5);
  for (const k of KICKS) {
    assert.equal(k.mode, 'snap15hz');
    assert.ok((k.fovPunch ?? 0) < 0);
  }

  // 5. Window aktif Mas Arya sinkron antara actorPositionAt dan poseFor (< 915)
  assert.equal(actorPositionAt('arya', 915), null);
  assert.equal(poseFor('arya', 915, cam0.pos), null);
  assert.notEqual(actorPositionAt('arya', 825), null);
  assert.notEqual(poseFor('arya', 825, cam0.pos), null);
});

test('EP06 Regresi D1/D2/C1: propTilt dalam radian wajar (|propTilt| <= 0.5) & kanon arya bald+peci', () => {
  // C1: Mas Arya wajib tetap bald di bawah peci
  assert.equal(CAST_PRESETS.arya.hairStyle, 'bald');
  assert.equal(CAST_PRESETS.arya.headgear, 'peci');
  assert.equal(ACTORS.find((a) => a.id === 'arya')?.preset, 'arya');

  for (let f = 0; f < TOTAL_FRAMES; f++) {
    const cam = sampleCamera(CAMS, f).pos;
    for (const a of ACTORS) {
      const p = poseFor(a.id, f, cam);
      if (!p) continue;
      for (const h of [p.leftHand, p.rightHand]) {
        if (h?.propTilt !== undefined) {
          assert.ok(
            Math.abs(h.propTilt) <= 0.5,
            `${a.id}@f${f} propTilt=${h.propTilt} rad melebihi batas wajar 0.5 rad`,
          );
        }
      }
      if (a.id === 'dimas') {
        if (!p.talk) {
          assert.equal(p.rightHand?.propTilt, undefined, `dimas@f${f} hening tetapi propTilt aktif`);
        } else if (p.rightHand?.propTilt !== undefined) {
          assert.ok(
            Math.abs(p.rightHand.propTilt) <= 0.12,
            `dimas@f${f} esteh propTilt=${p.rightHand.propTilt} rad > 0.12`,
          );
        }
      }
      if (a.id === 'buSiti') {
        assert.notEqual(p.leftArm, 'rest', `buSiti@f${f} memakai armPose rest di balik konter`);
        assert.notEqual(p.rightArm, 'rest', `buSiti@f${f} memakai armPose rest di balik konter`);
      }
    }
  }
});

test('EP06 Regresi D3/D4/D9: checkBillboardSweep lolos di seluruh 20 shot', () => {
  const bodyW = { bangUtoh: 0.52, ebot: 0.5, arya: 0.52, dimas: 0.52 } as const;
  const bad: string[] = [];
  for (const s of SHOTS) {
    for (let f = s.from; f < s.to; f += 2) {
      const cam = sampleCamera(CAMS, f).pos;
      for (const id of ['bangUtoh', 'ebot', 'arya'] as const) {
        const pos = actorPositionAt(id, f);
        const ap = poseFor(id, f, cam);
        if (!pos || !ap) continue;
        const r = checkBillboardSweep(pos, bodyW[id], id === 'ebot' ? 1.84 : 1.88, cam, FURNITURE_OBSTACLES, 0.04, {
          leftArm: ap.leftArm,
          rightArm: ap.rightArm,
          leftProp: ap.leftProp,
          rightProp: ap.rightProp,
        });
        if (!r.ok) {
          bad.push(`${s.id}@f${f} ${id}: ${r.collisions.map((c) => c.message).join('; ')}`);
          break;
        }
      }
      // Dimas duduk di WK_StoolRed2 memakai seatRadius=0.16: wajib bebas dari meja & semua non-stool serta tidak menembus kursi
      if (s.id === 'b3-dimas-bid' || s.id === 'b3-dimas-punch') {
        const pos = seatCardPos(EP06_SPOTS.dimasSeat, 0.16, cam);
        const ap = poseFor('dimas', f, cam)!;
        const nonStool = FURNITURE_OBSTACLES.filter((b) => !b.name.startsWith('WK_StoolRed2'));
        const rOther = checkBillboardSweep(pos, bodyW.dimas, 1.86, cam, nonStool, 0.04, {
          leftArm: ap.leftArm,
          rightArm: ap.rightArm,
          rightProp: ap.rightProp,
        });
        if (!rOther.ok) {
          bad.push(`${s.id}@f${f} dimas(nonStool): ${rOther.collisions.map((c) => c.message).join('; ')}`);
          break;
        }
        const stoolOnly = FURNITURE_OBSTACLES.filter((b) => b.name.startsWith('WK_StoolRed2'));
        const rStool = checkBillboardSweep(pos, bodyW.dimas, 1.86, cam, stoolOnly, 0.0, {
          leftArm: ap.leftArm,
          rightArm: ap.rightArm,
          rightProp: ap.rightProp,
        });
        if (!rStool.ok) {
          bad.push(`${s.id}@f${f} dimas(stool): ${rStool.collisions.map((c) => c.message).join('; ')}`);
          break;
        }
      }
    }
  }
  assert.deepEqual(bad, []);
});

test('EP06 Regresi D10: 2 IkanAsin3D bebas overlap (>= 0.01 m), di dalam WK_TableL_Top, & drawCat360 menghormati pawRaise', () => {
  const tableL = WARKOP_BOXES.find((b) => b.name === 'WK_TableL_Top')!;
  assert.ok(tableL, 'WK_TableL_Top harus ada di warkop.boxes.json');

  // Pada f1035 (awal b5-oyen-topdown), prop tawaran Oyen sudah mulai masuk meja (tidak kosong)
  const stTopDownStart = setStateAt(1035);
  assert.ok(stTopDownStart.oyenOfferT > 0.1, `oyenOfferT@f1035 terlalu kecil (${stTopDownStart.oyenOfferT})`);
  assert.ok(stTopDownStart.oyenOfferScale > 0.5, `oyenOfferScale@f1035 terlalu kecil (${stTopDownStart.oyenOfferScale})`);

  // Helper AABB terotasi XZ penuh (termasuk rotasi Y ikan + kerucut ekor + sudut nota)
  const rotatedFishBox = (
    name: string,
    offerX: number,
    offerZ: number,
    offerScale: number,
    localCenter: Vec3,
    ry: number,
    bodySemiX: number,
    bodySemiY: number,
    bodySemiZ: number,
    tailX: number,
    tailHalfLen: number,
    tailRad: number,
  ): NamedBox => {
    const minLocalX = Math.min(-bodySemiX, tailX - tailHalfLen);
    const maxLocalX = Math.max(bodySemiX, tailX + tailHalfLen);
    const maxLocalZ = Math.max(bodySemiZ, tailRad);
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const lx of [minLocalX, maxLocalX]) {
      for (const lz of [-maxLocalZ, maxLocalZ]) {
        const wx = offerX + (localCenter[0] + (lx * c + lz * s)) * offerScale;
        const wz = offerZ + (localCenter[2] + (-lx * s + lz * c)) * offerScale;
        minX = Math.min(minX, wx);
        maxX = Math.max(maxX, wx);
        minZ = Math.min(minZ, wz);
        maxZ = Math.max(maxZ, wz);
      }
    }
    const wy = 0.774 + localCenter[1] * offerScale;
    const hy = Math.max(bodySemiY, tailRad) * offerScale;
    return { name, min: [minX, wy - hy, minZ], max: [maxX, wy + hy, maxZ] };
  };

  const laptopHalfX = (0.16 * Math.cos(0.35) + 0.11 * Math.sin(0.35));
  const laptopHalfZ = (0.16 * Math.sin(0.35) + 0.11 * Math.cos(0.35));
  const laptop = boxFromCenter(
    'Laptop3D',
    [EP06_SPOTS.laptopTable[0], EP06_SPOTS.laptopTable[1] + 0.06, EP06_SPOTS.laptopTable[2]],
    [laptopHalfX * 2, 0.14, laptopHalfZ * 2],
  );

  // Sapuan penuh f1018..1784 (termasuk f1027, f1035, & fade-out f1765..1784): 100% di dalam WK_TableL_Top (maxX <= -1.095, maxZ <= 0.605) & bebas overlap (>= 0.0 m selalu, >= 0.01 m saat sc >= 0.92)
  for (let f = 1018; f <= 1784; f++) {
    const st = setStateAt(f);
    const offerX = -1.205 - st.oyenOfferT * 0.015;
    const offerZ = 0.4 + st.oyenOfferT * 0.055;
    const sc = st.oyenOfferScale;
    const fish1 = rotatedFishBox('IkanAsin_1', offerX, offerZ, sc, [0.05, 0.012, 0.086], 0.22, 0.0468, 0.01092, 0.01872, -0.048, 0.013, 0.018);
    const fish2 = rotatedFishBox('IkanAsin_2', offerX, offerZ, sc, [-0.07, 0.012, 0.086], -0.18, 0.0408, 0.0096, 0.01632, -0.045, 0.012, 0.016);
    const noteHalfX = (0.07 * Math.cos(0.12) + 0.036 * Math.sin(0.12)) * sc;
    const noteHalfZ = (0.07 * Math.sin(0.12) + 0.036 * Math.cos(0.12)) * sc;
    const note = boxFromCenter('DiegeticNote_5RB', [offerX, 0.778, offerZ], [noteHalfX * 2, 0.01 * sc, noteHalfZ * 2]);

    const resZero = checkPropOverlap([fish1, fish2, note, laptop], 0.0);
    assert.equal(resZero.ok, true, `@f${f} (minGap=0.0): ${resZero.violations.map((v) => v.message).join('\n')}`);
    if (sc >= 0.92) {
      const res = checkPropOverlap([fish1, fish2, note, laptop], 0.01);
      assert.equal(res.ok, true, `@f${f} (minGap=0.01): ${res.violations.map((v) => v.message).join('\n')}`);
    }

    for (const propBox of [fish1, fish2, note]) {
      assert.ok(propBox.min[0] >= tableL.min[0], `@f${f} ${propBox.name} minX=${propBox.min[0].toFixed(4)} < tableL.minX`);
      assert.ok(propBox.max[0] <= -1.095, `@f${f} ${propBox.name} maxX=${propBox.max[0].toFixed(4)} > -1.095 (tableL.maxX=${tableL.max[0]})`);
      assert.ok(propBox.min[2] >= tableL.min[2], `@f${f} ${propBox.name} minZ=${propBox.min[2].toFixed(4)} < tableL.minZ`);
      assert.ok(propBox.max[2] <= 0.605, `@f${f} ${propBox.name} maxZ=${propBox.max[2].toFixed(4)} > 0.605`);
      assert.ok(propBox.max[2] <= tableL.max[2], `@f${f} ${propBox.name} maxZ=${propBox.max[2].toFixed(4)} > tableL.maxZ`);
    }
  }

  // Verifikasi drawCat360 (yawDeg=-22, stance='sit') menggambar cakar terangkat saat pawRaise='right'
  const recordOps = (pawRaise: 'none' | 'right') => {
    const pts: string[] = [];
    const noop = () => {};
    const grad = () => ({ addColorStop: noop });
    const ctx = new Proxy(
      {
        beginPath: noop,
        closePath: noop,
        createRadialGradient: grad,
        createLinearGradient: grad,
        moveTo: (x: number, y: number) => pts.push(`M${Math.round(x)},${Math.round(y)}`),
        lineTo: (x: number, y: number) => pts.push(`L${Math.round(x)},${Math.round(y)}`),
        quadraticCurveTo: (_cx: number, _cy: number, x: number, y: number) => pts.push(`Q${Math.round(x)},${Math.round(y)}`),
        bezierCurveTo: (_1: number, _2: number, _3: number, _4: number, x: number, y: number) => pts.push(`B${Math.round(x)},${Math.round(y)}`),
        ellipse: (x: number, y: number) => pts.push(`E${Math.round(x)},${Math.round(y)}`),
        arc: (x: number, y: number) => pts.push(`A${Math.round(x)},${Math.round(y)}`),
        roundRect: noop,
        fill: noop,
        stroke: noop,
        clip: noop,
        save: noop,
        restore: noop,
        translate: noop,
        rotate: noop,
        scale: noop,
        clearRect: noop,
        fillRect: noop,
        strokeRect: noop,
        fillText: noop,
        strokeText: noop,
      },
      { get: (t, k) => (k in t ? (t as Record<PropertyKey, unknown>)[k] : noop), set: () => true },
    ) as unknown as CanvasRenderingContext2D;
    drawCat(ctx, CAT_PRESETS.oyen, { ...oyenPoseAt(1090), pawRaise });
    return pts.join('|');
  };
  assert.notEqual(recordOps('right'), recordOps('none'), 'drawCat360 sit harus merespons pawRaise');
  // Verifikasi drawCat360 (yawDeg=-15, stance='stand') juga menghormati pawRaise
  const recordStandOps = (pawRaise: 'none' | 'right') => {
    const pts: string[] = [];
    const noop = () => {};
    const grad = () => ({ addColorStop: noop });
    const ctx = new Proxy(
      {
        beginPath: noop,
        closePath: noop,
        createRadialGradient: grad,
        createLinearGradient: grad,
        moveTo: (x: number, y: number) => pts.push(`M${Math.round(x)},${Math.round(y)}`),
        lineTo: (x: number, y: number) => pts.push(`L${Math.round(x)},${Math.round(y)}`),
        quadraticCurveTo: (_cx: number, _cy: number, x: number, y: number) => pts.push(`Q${Math.round(x)},${Math.round(y)}`),
        bezierCurveTo: (_1: number, _2: number, _3: number, _4: number, x: number, y: number) => pts.push(`B${Math.round(x)},${Math.round(y)}`),
        ellipse: (x: number, y: number) => pts.push(`E${Math.round(x)},${Math.round(y)}`),
        arc: (x: number, y: number) => pts.push(`A${Math.round(x)},${Math.round(y)}`),
        roundRect: noop,
        fill: noop,
        stroke: noop,
        clip: noop,
        save: noop,
        restore: noop,
        translate: noop,
        rotate: noop,
        scale: noop,
        clearRect: noop,
        fillRect: noop,
        strokeRect: noop,
        fillText: noop,
        strokeText: noop,
      },
      { get: (t, k) => (k in t ? (t as Record<PropertyKey, unknown>)[k] : noop), set: () => true },
    ) as unknown as CanvasRenderingContext2D;
    drawCat(ctx, CAT_PRESETS.oyen, { face: 'happy', stance: 'stand', yawDeg: -15, pawRaise, pawReach: 0.9 });
    return pts.join('|');
  };
  assert.notEqual(recordStandOps('right'), recordStandOps('none'), 'drawCat360 stand harus merespons pawRaise');
});

test('EP06 Regresi D4/D5/D6/D7/D8/D9: checkSafeFraming & checkScreenOcclusion & safe-zone 4-platform', () => {
  const U = (f: number): FramingSubject => ({
    name: 'Bang Utoh',
    center: [EP06_SPOTS.utohStand[0], 1.25, EP06_SPOTS.utohStand[2]],
    halfW: 0.25,
    halfH: 0.24,
    avoidSubtitle: true,
  });
  const E: FramingSubject = {
    name: 'Ebot',
    center: [EP06_SPOTS.ebotStand[0], 1.22, EP06_SPOTS.ebotStand[2]],
    halfW: 0.24,
    halfH: 0.24,
    avoidSubtitle: true,
  };
  const AR: FramingSubject = {
    name: 'Mas Arya',
    center: [EP06_SPOTS.aryaInspect[0], 1.25, EP06_SPOTS.aryaInspect[2]],
    halfW: 0.24,
    halfH: 0.24,
    avoidSubtitle: true,
  };
  const OY: FramingSubject = {
    name: 'Si Oyen',
    center: [EP06_SPOTS.oyenTable[0], EP06_SPOTS.oyenTable[1] + 0.28, EP06_SPOTS.oyenTable[2]],
    halfW: 0.14,
    halfH: 0.14,
    avoidSubtitle: true,
  };
  const LAPTOP: FramingSubject = {
    name: 'Laptop3D',
    center: [EP06_SPOTS.laptopTable[0], EP06_SPOTS.laptopTable[1] + 0.1, EP06_SPOTS.laptopTable[2]],
    halfW: 0.17,
    halfH: 0.12,
    avoidSubtitle: true,
  };
  const PAPAN: FramingSubject = {
    name: 'PapanLelang3D',
    center: EP06_SPOTS.papanLelang as Vec3,
    halfW: 0.39,
    halfH: 0.19,
    avoidSubtitle: true,
  };
  const SURAT: FramingSubject = {
    name: 'SuratDeadline3D',
    center: [0.4, 0.81, -0.04],
    halfW: 0.18,
    halfH: 0.11,
    avoidSubtitle: true,
  };

  // D7: Hook f0..104 (b1-hook-gebrak: Laptop + Oyen + Utoh utuh; b1-hook-punch: Oyen + Utoh utuh; Ebot di luar tepi kanan > 1.02) & f1799
  for (const f of [...Array.from({ length: 105 }, (_, i) => i), 1799]) {
    const baseCam = sampleCamera(CAMS, f);
    const sh = kickOffset(KICKS, f, baseCam);
    const cam = {
      pos: [baseCam.pos[0] + sh.dx, baseCam.pos[1] + sh.dy, baseCam.pos[2] + (sh.dz ?? 0)] as Vec3,
      look: baseCam.look,
      fov: baseCam.fov + (sh.dfov ?? 0),
      roll: baseCam.roll + sh.droll,
    };
    const subjects = f < 58 || f === 1799 ? [LAPTOP, OY, U(f)] : [OY, U(f)];
    const res = checkSafeFraming(cam, subjects);
    assert.equal(res.ok, true, `Hook@f${f}: ${res.violations.map((v) => v.message).join('; ')}`);
    const ebotLeft = projectPoint(cam, [EP06_SPOTS.ebotStand[0] - 0.24, 1.22, EP06_SPOTS.ebotStand[2]], 9 / 16);
    assert.ok(ebotLeft.x > 1.02, `Hook@f${f}: tepi kiri Ebot bocor ke frame (x=${ebotLeft.x.toFixed(3)})`);
  }

  // D4: Dimas (wajah + gelas esteh di atas zona subtitle 9:16)
  for (const f of [385, 465, 515]) {
    const cam = sampleCamera(CAMS, f);
    const dc = seatCardPos(EP06_SPOTS.dimasSeat, 0.16, cam.pos);
    const res = checkSafeFraming(cam, [
      { name: 'Dimas kepala', center: [dc[0], 1.04, dc[2]], halfW: 0.18, halfH: 0.18, avoidSubtitle: true },
      { name: 'Dimas esteh', center: [dc[0] + 0.15, 0.75, dc[2]], halfW: 0.08, halfH: 0.08, avoidSubtitle: true },
    ]);
    assert.equal(res.ok, true, `Dimas@f${f}: ${res.violations.map((v) => v.message).join('; ')}`);
  }

  // D8: Ebot + PapanLelang utuh di b3-ebot-papan & b5-ebot-tease
  for (const f of [545, 575, 1015]) {
    const cam = sampleCamera(CAMS, f);
    const ebotWithPen: FramingSubject = {
      name: 'Ebot + pen',
      center: [EP06_SPOTS.ebotStand[0] + 0.04, 1.12, EP06_SPOTS.ebotStand[2]],
      halfW: 0.24,
      halfH: 0.26,
      avoidSubtitle: true,
    };
    const res = checkSafeFraming(cam, [PAPAN, ebotWithPen]);
    assert.equal(res.ok, true, `EbotPapan@f${f}: ${res.violations.map((v) => v.message).join('; ')}`);
  }

  // D9: Two-shot Arya + Utoh utuh di b4-arya-hatpop & tanpa oklusi Utoh maupun Oyen selama b4-arya-walk (f630..714 penuh)
  for (let f = 630; f <= 714; f++) {
    const camWalk = sampleCamera(CAMS, f);
    const aryaMid = actorPositionAt('arya', f)!;
    const aryaSub: FramingSubject = { name: 'Mas Arya', center: [aryaMid[0], 1.25, aryaMid[2]], halfW: 0.24, halfH: 0.24 };
    const occUtoh = checkScreenOcclusion(camWalk, U(f), [aryaSub]);
    assert.equal(occUtoh.ok, true, `@f${f} vs Utoh: ${occUtoh.hits.map((h) => h.message).join('; ')}`);
    const occOyen = checkScreenOcclusion(camWalk, OY, [aryaSub], undefined, 0);
    assert.equal(occOyen.ok, true, `@f${f} vs Oyen: ${occOyen.hits.map((h) => h.message).join('; ')}`);

    const ap = poseFor('arya', f, camWalk.pos)!;
    if (ap.talk) {
      assert.ok(
        Math.abs(ap.yawDeg ?? 0) <= 45,
        `Mas Arya@f${f} berbicara dengan yawDeg=${ap.yawDeg?.toFixed(1)}° (terlalu profil -> mulut rawan keluar rahang)`,
      );
    }
  }

  const camHatPop = sampleCamera(CAMS, 825);
  assert.equal(
    checkSafeFraming(camHatPop, [AR, U(825)]).ok,
    true,
    checkSafeFraming(camHatPop, [AR, U(825)]).violations.map((v) => v.message).join('; '),
  );
  assert.equal(checkScreenOcclusion(camHatPop, U(825), [AR]).ok, true);

  // D6: SuratDeadline3D bebas dari mulut/dagu Ebot & masuk frame aman di seluruh b6-ebot-deadline (f1290..1424)
  for (let f = 1290; f <= 1424; f++) {
    const cam = sampleCamera(CAMS, f);
    const ebotMouth: FramingSubject = {
      name: 'Mulut Ebot',
      center: [EP06_SPOTS.ebotStand[0], 1.12, EP06_SPOTS.ebotStand[2]],
      halfW: 0.12,
      halfH: 0.08,
      avoidSubtitle: true,
    };
    const occ = checkScreenOcclusion(cam, ebotMouth, [SURAT], undefined, 0);
    assert.equal(occ.ok, true, `Surat@f${f}: ${occ.hits.map((h) => h.message).join('; ')}`);
    const sfSurat = checkSafeFraming(cam, [SURAT]);
    assert.equal(sfSurat.ok, true, `SuratFraming@f${f}: ${sfSurat.violations.map((v) => v.message).join('; ')}`);
    const sfFull = checkSafeFraming(cam, [E, SURAT], 9 / 16, f >= 1297 && f <= 1403 ? 0.88 : 0.91, 0.88);
    assert.equal(sfFull.ok, true, `SuratFraming@f${f}: ${sfFull.violations.map((v) => v.message).join('; ')}`);
  }

  // D5: b7-pilihan-abc (f1522..1754) — Utoh, Oyen, Ebot, & 3 papan A/B/C (1.0x & 1.07x) aman di safe-zone 4 platform & >= 24px di atas SUB_STACK (1485px)
  for (let f = 1522; f <= 1754; f++) {
    const baseCam = sampleCamera(CAMS, f);
    const sh = kickOffset(KICKS, f, baseCam);
    const camChoice = {
      pos: [baseCam.pos[0] + sh.dx, baseCam.pos[1] + sh.dy, baseCam.pos[2] + (sh.dz ?? 0)] as Vec3,
      look: baseCam.look,
      fov: baseCam.fov + (sh.dfov ?? 0),
      roll: baseCam.roll + sh.droll,
    };
    const boardSubjects: FramingSubject[] = [];
    for (const [label, y] of [
      ['A', 0.9],
      ['B', 0.73],
      ['C', 0.56],
    ] as const) {
      for (const sc of [1.0, 1.07]) {
        const halfW = 0.3 * sc;
        const halfH = 0.0675 * sc;
        const tl = projectPoint(camChoice, [-0.84 - halfW, y + halfH, 1.44], 9 / 16);
        const br = projectPoint(camChoice, [-0.84 + halfW, y - halfH, 1.44], 9 / 16);
        const leftPx = (tl.x + 1) * 0.5 * 1080;
        const rightPx = (br.x + 1) * 0.5 * 1080;
        const topPx = (1 - tl.y) * 0.5 * 1920;
        const botPx = (1 - br.y) * 0.5 * 1920;
        assert.ok(leftPx >= 1080 * 0.08, `@f${f} Papan ${label} (${sc}x) kiri=${leftPx.toFixed(0)}px < 8%`);
        assert.ok(rightPx <= 1080 * 0.78, `@f${f} Papan ${label} (${sc}x) kanan=${rightPx.toFixed(0)}px > 78%`);
        assert.ok(topPx >= 1920 * 0.44, `@f${f} Papan ${label} (${sc}x) atas=${topPx.toFixed(0)}px < 44%`);
        assert.ok(botPx <= 1920 * 0.73, `@f${f} Papan ${label} (${sc}x) bawah=${botPx.toFixed(0)}px > 73%`);
        assert.ok(botPx <= 1485 - 24, `@f${f} Papan ${label} (${sc}x) bawah=${botPx.toFixed(0)}px terlalu dekat SUB_STACK 1485px`);
        boardSubjects.push({ name: `Papan ${label} ${sc}x`, center: [-0.84, y, 1.44], halfW, halfH, avoidSubtitle: true });
      }
    }
    const sfChoice = checkSafeFraming(camChoice, [U(f), OY, E, ...boardSubjects]);
    assert.equal(sfChoice.ok, true, `b7-pilihan-abc@f${f}: ${sfChoice.violations.map((v) => v.message).join('; ')}`);
  }
});

test('EP06 Regresi R-02/R-04/R-05/R-06/R-08/R-09/R-10: earcup clearance D12, f1784->f1785 continuity, f0630 safe framing, & U7 pacing', () => {
  // (a) D12 earcup clearance untuk bangUtoh 'raise'
  for (let f = 0; f < TOTAL_FRAMES; f++) {
    const cam = sampleCamera(CAMS, f).pos;
    const p = poseFor('bangUtoh', f, cam)!;
    if (p.leftArm === 'raise' && f < EP06_LOOP_CUT_FRAME) {
      const pt = actorHandPoint('bangUtoh', p, -1);
      assert.ok(
        Math.abs(pt.rawX - 350) >= 150 || pt.rawY >= 380,
        `bangUtoh@f${f} left 'raise' menabrak earcup (rawX=${pt.rawX.toFixed(1)}, rawY=${pt.rawY.toFixed(1)})`,
      );
    }
    if (p.rightArm === 'raise' && f < EP06_LOOP_CUT_FRAME) {
      const pt = actorHandPoint('bangUtoh', p, 1);
      assert.ok(
        Math.abs(pt.rawX - 350) >= 145 || pt.rawY >= 380,
        `bangUtoh@f${f} right 'raise' menabrak earcup (rawX=${pt.rawX.toFixed(1)}, rawY=${pt.rawY.toFixed(1)})`,
      );
    }
  }

  // (b) Loop transition continuity f1784 -> f1785 (nol 1-frame arm jump & prop pop)
  const cam1784 = sampleCamera(CAMS, 1784).pos;
  const cam1785 = sampleCamera(CAMS, 1785).pos;
  const u1784 = poseFor('bangUtoh', 1784, cam1784)!;
  const u1785 = poseFor('bangUtoh', 1785, cam1785)!;
  const lh1784 = actorHandPoint('bangUtoh', u1784, -1);
  const lh1785 = actorHandPoint('bangUtoh', u1785, -1);
  const rh1784 = actorHandPoint('bangUtoh', u1784, 1);
  const rh1785 = actorHandPoint('bangUtoh', u1785, 1);
  assert.ok(
    Math.hypot(lh1785.x - lh1784.x, lh1785.y - lh1784.y) < 8,
    `Lompatan tangan kiri f1784->f1785: (${lh1784.x.toFixed(1)},${lh1784.y.toFixed(1)}) -> (${lh1785.x.toFixed(1)},${lh1785.y.toFixed(1)})`,
  );
  assert.ok(
    Math.hypot(rh1785.x - rh1784.x, rh1785.y - rh1784.y) < 8,
    `Lompatan tangan kanan f1784->f1785: (${rh1784.x.toFixed(1)},${rh1784.y.toFixed(1)}) -> (${rh1785.x.toFixed(1)},${rh1785.y.toFixed(1)})`,
  );
  const st1784 = setStateAt(1784);
  const st1785 = setStateAt(1785);
  assert.equal(st1784.boardTitle, st1785.boardTitle);
  assert.ok(st1784.oyenCodeOpacity < 0.02, `oyenCodeOpacity@f1784=${st1784.oyenCodeOpacity}`);
  assert.ok(st1784.oyenOfferScale < 0.02, `oyenOfferScale@f1784=${st1784.oyenOfferScale}`);

  // (c) checkSafeFraming at f0630 (b4-arya-walk start) untuk Mas Arya & Bang Utoh
  const cam630 = sampleCamera(CAMS, 630);
  const aryaStart = actorPositionAt('arya', 630)!;
  const sf630 = checkSafeFraming(cam630, [
    { name: 'Mas Arya@f630', center: [aryaStart[0], 1.25, aryaStart[2]], halfW: 0.24, halfH: 0.24, avoidSubtitle: true },
    { name: 'Bang Utoh@f630', center: [EP06_SPOTS.utohStand[0], 1.25, EP06_SPOTS.utohStand[2]], halfW: 0.25, halfH: 0.24, avoidSubtitle: true },
  ]);
  assert.equal(sf630.ok, true, sf630.violations.map((v) => v.message).join('; '));

  // (d) Stray '?' FX tidak pernah muncul di b3-ebot-papan, b5-ebot-tease, atau b7-pilihan-abc
  for (const f of [525, 580, 990, 1020, 1560, 1600, 1680, 1720]) {
    const p = poseFor('bangUtoh', f, sampleCamera(CAMS, f).pos)!;
    assert.equal(p.fx, 'none', `bangUtoh@f${f} tidak boleh memunculkan stray fx=${p.fx}`);
  }

  // (e) Spy ctx pada drawCat f1024..1106 & f1559..1624: pawPad & perpindahan cakar terdekat <= 4 px
  const spyCatDraw = (frame: number) => {
    type Mat = [number, number, number, number, number, number]; // a, b, c, d, e, f
    const stack: { mat: Mat; alpha: number }[] = [];
    let mat: Mat = [1, 0, 0, 1, 0, 0];
    let globalAlpha = 1;
    let fillStyle = '';
    let lastEllipse: { x: number; y: number; rx: number; ry: number } | null = null;
    let pawPadCount = 0;
    const paws: { x: number; y: number }[] = [];

    const mul = (m1: Mat, m2: Mat): Mat => [
      m1[0] * m2[0] + m1[2] * m2[1],
      m1[1] * m2[0] + m1[3] * m2[1],
      m1[0] * m2[2] + m1[2] * m2[3],
      m1[1] * m2[2] + m1[3] * m2[3],
      m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
      m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
    ];
    const xform = (x: number, y: number) => ({
      x: mat[0] * x + mat[2] * y + mat[4],
      y: mat[1] * x + mat[3] * y + mat[5],
    });
    const noop = () => {};
    const grad = () => ({ addColorStop: noop });

    const target = {
      beginPath: () => {
        lastEllipse = null;
      },
      closePath: noop,
      createRadialGradient: grad,
      createLinearGradient: grad,
      moveTo: noop,
      lineTo: noop,
      quadraticCurveTo: noop,
      bezierCurveTo: noop,
      ellipse: (x: number, y: number, rx: number, ry: number) => {
        lastEllipse = { x, y, rx, ry };
      },
      arc: noop,
      roundRect: noop,
      fill: () => {
        if (fillStyle === CAT_PRESETS.oyen.pawPad) {
          pawPadCount++;
        } else if (
          fillStyle === CAT_PRESETS.oyen.cream &&
          lastEllipse &&
          lastEllipse.x === 0 &&
          lastEllipse.y === 0 &&
          lastEllipse.rx >= 15 &&
          lastEllipse.rx <= 32 &&
          lastEllipse.ry <= 22
        ) {
          paws.push(xform(0, 0));
        }
      },
      stroke: noop,
      clip: noop,
      save: () => {
        stack.push({ mat: [...mat] as Mat, alpha: globalAlpha });
      },
      restore: () => {
        const s = stack.pop();
        if (s) {
          mat = s.mat;
          globalAlpha = s.alpha;
        }
      },
      translate: (dx: number, dy: number) => {
        mat = mul(mat, [1, 0, 0, 1, dx, dy]);
      },
      rotate: (rad: number) => {
        const c = Math.cos(rad);
        const s = Math.sin(rad);
        mat = mul(mat, [c, s, -s, c, 0, 0]);
      },
      scale: (sx: number, sy: number) => {
        mat = mul(mat, [sx, 0, 0, sy, 0, 0]);
      },
      clearRect: noop,
      fillRect: noop,
      strokeRect: noop,
      fillText: noop,
      strokeText: noop,
    };
    const ctx = new Proxy(target, {
      get: (t, k) => {
        if (k === 'fillStyle') return fillStyle;
        if (k === 'globalAlpha') return globalAlpha;
        return k in t ? (t as Record<PropertyKey, unknown>)[k] : noop;
      },
      set: (_t, k, v) => {
        if (k === 'fillStyle') fillStyle = String(v);
        else if (k === 'globalAlpha') globalAlpha = Number(v);
        return true;
      },
    }) as unknown as CanvasRenderingContext2D;
    drawCat(ctx, CAT_PRESETS.oyen, oyenPoseAt(frame));
    return { pawPadCount, paws };
  };

  assert.ok(spyCatDraw(1090).pawPadCount >= 4, `pawPadCount(1090) harus >= 4`);
  assert.equal(spyCatDraw(1105).pawPadCount, 0, `pawPadCount(1105) harus 0`);
  assert.equal(spyCatDraw(1623).pawPadCount, 0, `pawPadCount(1623) harus 0`);

  const maxNearestPawDelta = (fA: number, fB: number) => {
    const a = spyCatDraw(fA).paws;
    const b = spyCatDraw(fB).paws;
    assert.ok(a.length >= 4 && b.length >= 4, `f${fA}/f${fB} harus menggambar >= 4 cakar`);
    let worst = 0;
    for (const pa of a) {
      let best = Infinity;
      for (const pb of b) best = Math.min(best, Math.hypot(pa.x - pb.x, pa.y - pb.y));
      worst = Math.max(worst, best);
    }
    return worst;
  };
  for (const [fA, fB] of [
    [1024, 1025],
    [1105, 1106],
    [1559, 1560],
    [1623, 1624],
  ] as const) {
    const d = maxNearestPawDelta(fA, fB);
    assert.ok(d <= 4, `Loncatan cakar Oyen f${fA}->f${fB}: ${d.toFixed(2)} px > 4 px`);
  }

  // (e2) boardScale f1755..1799: >= 0.05, delta <= 0.35, f1764 <= 0.06 & |f1764-f1763| <= 0.1, f1799 === f0
  for (let f = 1755; f <= 1799; f++) {
    const bs = setStateAt(f).boardScale;
    assert.ok(bs >= 0.05 - 1e-9, `boardScale@f${f}=${bs} < 0.05`);
    if (f < 1799) {
      const next = setStateAt(f + 1).boardScale;
      assert.ok(Math.abs(next - bs) <= 0.35 + 1e-9, `boardScale delta f${f}->f${f + 1}=${Math.abs(next - bs).toFixed(3)} > 0.35`);
    }
  }
  const bs1763 = setStateAt(1763).boardScale;
  const bs1764 = setStateAt(1764).boardScale;
  assert.ok(bs1764 <= 0.06 + 1e-9, `boardScale@f1764=${bs1764} > 0.06`);
  assert.ok(Math.abs(bs1764 - bs1763) <= 0.1 + 1e-9, `|boardScale(1764)-boardScale(1763)|=${Math.abs(bs1764 - bs1763).toFixed(4)} > 0.1`);
  assert.equal(setStateAt(1799).boardScale, setStateAt(0).boardScale);

  // (e3-spy) Spy ctx pada drawActor bangUtoh: jari telunjuk 'point' (lineWidth 13 & 6.5) & transisi pointBlend mulus
  const spyActorHandStrokes = (pose: ReturnType<typeof poseFor>) => {
    assert.ok(pose);
    type Mat = [number, number, number, number, number, number];
    const stack: { mat: Mat; alpha: number }[] = [];
    let mat: Mat = [1, 0, 0, 1, 0, 0];
    let globalAlpha = 1;
    let lineWidth = 1;
    let movePt: { x: number; y: number } | null = null;
    let lastLine: { sx: number; sy: number; ex: number; ey: number } | null = null;
    const strokes: { sx: number; sy: number; ex: number; ey: number; lineWidth: number; globalAlpha: number; reach: number }[] = [];
    const mul = (m1: Mat, m2: Mat): Mat => [
      m1[0] * m2[0] + m1[2] * m2[1],
      m1[1] * m2[0] + m1[3] * m2[1],
      m1[0] * m2[2] + m1[2] * m2[3],
      m1[1] * m2[2] + m1[3] * m2[3],
      m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
      m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
    ];
    const xform = (x: number, y: number) => ({
      x: mat[0] * x + mat[2] * y + mat[4],
      y: mat[1] * x + mat[3] * y + mat[5],
    });
    const noop = () => {};
    const grad = () => ({ addColorStop: noop });
    const ctx = new Proxy(
      {
        beginPath: () => {
          movePt = null;
          lastLine = null;
        },
        closePath: noop,
        createRadialGradient: grad,
        createLinearGradient: grad,
        moveTo: (x: number, y: number) => {
          movePt = xform(x, y);
        },
        lineTo: (x: number, y: number) => {
          if (movePt) {
            const e = xform(x, y);
            lastLine = { sx: movePt.x, sy: movePt.y, ex: e.x, ey: e.y };
          }
        },
        quadraticCurveTo: () => {
          lastLine = null;
        },
        bezierCurveTo: () => {
          lastLine = null;
        },
        ellipse: () => {
          lastLine = null;
        },
        arc: () => {
          lastLine = null;
        },
        roundRect: noop,
        fill: noop,
        stroke: () => {
          if (lastLine && (lineWidth === 13 || lineWidth === 6.5)) {
            strokes.push({
              ...lastLine,
              lineWidth,
              globalAlpha,
              reach: Math.hypot(lastLine.ex - lastLine.sx, lastLine.ey - lastLine.sy),
            });
          }
        },
        clip: noop,
        save: () => {
          stack.push({ mat: [...mat] as Mat, alpha: globalAlpha });
        },
        restore: () => {
          const s = stack.pop();
          if (s) {
            mat = s.mat;
            globalAlpha = s.alpha;
          }
        },
        translate: (dx: number, dy: number) => {
          mat = mul(mat, [1, 0, 0, 1, dx, dy]);
        },
        rotate: (rad: number) => {
          const c = Math.cos(rad);
          const s = Math.sin(rad);
          mat = mul(mat, [c, s, -s, c, 0, 0]);
        },
        scale: (sx: number, sy: number) => {
          mat = mul(mat, [sx, 0, 0, sy, 0, 0]);
        },
        clearRect: noop,
        fillRect: noop,
        strokeRect: noop,
        fillText: noop,
        strokeText: noop,
      },
      {
        get: (t, k) => {
          if (k === 'lineWidth') return lineWidth;
          if (k === 'globalAlpha') return globalAlpha;
          return k in t ? (t as Record<PropertyKey, unknown>)[k] : noop;
        },
        set: (_t, k, v) => {
          if (k === 'lineWidth') lineWidth = Number(v);
          else if (k === 'globalAlpha') globalAlpha = Number(v);
          return true;
        },
      },
    ) as unknown as CanvasRenderingContext2D;

    drawActor(ctx, 'bangUtoh', pose);
    const lh = actorHandPoint('bangUtoh', pose, -1);
    return strokes.filter((s) => Math.hypot(s.sx - lh.x, s.sy - lh.y) < 25);
  };

  for (const f of [1784, 1785, 1799, 0]) {
    const p = poseFor('bangUtoh', f, sampleCamera(CAMS, f).pos)!;
    const fingerStrokes = spyActorHandStrokes(p);
    assert.equal(fingerStrokes.length, 0, `bangUtoh@f${f} (raise) harus memiliki 0 stroke jari telunjuk`);
  }
  const p0 = poseFor('bangUtoh', 0, sampleCamera(CAMS, 0).pos)!;
  const p1799 = poseFor('bangUtoh', 1799, sampleCamera(CAMS, 1799).pos)!;
  assert.equal(spyActorHandStrokes(p1799).length, spyActorHandStrokes(p0).length);

  // Verifikasi mode 'point' aktif (f1160 & f1580) menggambar 2 stroke jari telunjuk (13 & 6.5) dengan globalAlpha=1 & reach >= 20 px
  for (const f of [1160, 1580]) {
    const p = poseFor('bangUtoh', f, sampleCamera(CAMS, f).pos)!;
    const fingerStrokes = spyActorHandStrokes(p);
    assert.equal(fingerStrokes.length, 2, `bangUtoh@f${f} ('point') harus memiliki 2 stroke jari telunjuk`);
    for (const s of fingerStrokes) {
      assert.equal(s.globalAlpha, 1);
      assert.ok(s.reach >= 20, `bangUtoh@f${f} finger reach=${s.reach.toFixed(1)} < 20 px`);
    }
  }
  // Verifikasi pointBlend bertahap saat transisi from:'point' -> 'raise'
  const basePointPose = poseFor('bangUtoh', 1160, sampleCamera(CAMS, 1160).pos)!;
  const midBlendStrokes = spyActorHandStrokes({ ...basePointPose, leftArm: 'raise', leftHand: { ...basePointPose.leftHand, from: 'point', t: 0.5 } });
  const fadeBlendStrokes = spyActorHandStrokes({ ...basePointPose, leftArm: 'raise', leftHand: { ...basePointPose.leftHand, from: 'point', t: 0.9 } });
  const zeroBlendStrokes = spyActorHandStrokes({ ...basePointPose, leftArm: 'raise', leftHand: { ...basePointPose.leftHand, from: 'point', t: 0.99 } });
  assert.equal(midBlendStrokes.length, 2);
  assert.ok(midBlendStrokes[0].reach > 10 && midBlendStrokes[0].reach < 15, `pointBlend=0.5 reach=${midBlendStrokes[0].reach.toFixed(1)}`);
  assert.equal(fadeBlendStrokes.length, 2);
  assert.ok(fadeBlendStrokes[0].globalAlpha > 0 && fadeBlendStrokes[0].globalAlpha < 1, `pointBlend=0.1 alpha=${fadeBlendStrokes[0].globalAlpha}`);
  assert.equal(zeroBlendStrokes.length, 0);

  // (e3) Iterasi 2: b5-utoh-kaget5rb (f1155..1289 penuh) menjaga jari telunjuk kiri 'point' & shock FX di atas kepala tetap di safe margin (>= 6%)
  for (let f = 1155; f <= 1289; f++) {
    const baseCam = sampleCamera(CAMS, f);
    const sh = kickOffset(KICKS, f, baseCam);
    const cam = {
      pos: [baseCam.pos[0] + sh.dx, baseCam.pos[1] + sh.dy, baseCam.pos[2] + (sh.dz ?? 0)] as Vec3,
      look: baseCam.look,
      fov: baseCam.fov + (sh.dfov ?? 0),
      roll: baseCam.roll + sh.droll,
    };
    const p = poseFor('bangUtoh', f, cam.pos)!;
    const lh = actorHandPoint('bangUtoh', p, -1);
    const uHeight = 1.88;
    const uWidth = uHeight * (ACTOR_W / ACTOR_H);
    const tipOffsetX = ((lh.x - 36.5 - ACTOR_W / 2) / ACTOR_W) * uWidth;
    const tipY = ((ACTOR_SOLE_Y - (lh.y - 14)) / ACTOR_H) * uHeight;
    const fxTopY = ((ACTOR_SOLE_Y - 28) / ACTOR_H) * uHeight;

    const toCamX = cam.pos[0] - EP06_SPOTS.utohStand[0];
    const toCamZ = cam.pos[2] - EP06_SPOTS.utohStand[2];
    const toCamLen = Math.hypot(toCamX, toCamZ) || 1;
    const cardRightX = toCamZ / toCamLen;
    const cardRightZ = -toCamX / toCamLen;
    const leftTipWorld: Vec3 = [
      EP06_SPOTS.utohStand[0] + cardRightX * tipOffsetX,
      tipY,
      EP06_SPOTS.utohStand[2] + cardRightZ * tipOffsetX,
    ];

    const sf = checkSafeFraming(cam, [
      { name: `Utoh@f${f}`, center: [EP06_SPOTS.utohStand[0], 1.25, EP06_SPOTS.utohStand[2]], halfW: 0.25, halfH: 0.24, avoidSubtitle: true },
      { name: `UtohPointTip@f${f}`, center: leftTipWorld, halfW: 0.02, halfH: 0.02, avoidSubtitle: true },
      { name: `UtohShockFX@f${f}`, center: [EP06_SPOTS.utohStand[0], fxTopY, EP06_SPOTS.utohStand[2]], halfW: 0.14, halfH: 0.04, avoidSubtitle: false },
    ]);
    assert.equal(sf.ok, true, `b5-utoh-kaget5rb@f${f}: ${sf.violations.map((v) => v.message).join('; ')}`);
  }

  // (f) R-08: PapanLelang3D (termasuk sudut kanan-atas depan & belakang terotasi) & Bu Siti di luar tepi kiri frame saat b6-ebot-deadline (f1290..1424 penuh)
  for (let f = 1290; f <= 1424; f++) {
    const cam = sampleCamera(CAMS, f);
    const papanRight = projectPoint(
      cam,
      [EP06_SPOTS.papanLelang[0] + 0.39 * Math.cos(0.18) - 0.0225 * Math.sin(0.18), 1.37, EP06_SPOTS.papanLelang[2] + 0.39 * Math.sin(0.18) + 0.0225 * Math.cos(0.18)],
      9 / 16,
    );
    const sitiRight = projectPoint(cam, [EP06_SPOTS.buSitiCounter[0] + 0.29, 1.5, EP06_SPOTS.buSitiCounter[2]], 9 / 16);
    assert.ok(papanRight.x < -1.02, `b6-ebot-deadline@f${f} PapanLelang3D masih dekat/masuk tepi kiri (x=${papanRight.x.toFixed(3)})`);
    assert.ok(sitiRight.x < -1.02, `b6-ebot-deadline@f${f} Bu Siti + sodet masuk frame (x=${sitiRight.x.toFixed(3)})`);
  }

  // (g) R-09: Pacing U1 & E3 dalam [3.5, 3.8] kata/dtk, U7 dalam [3.5, 4.0] kata/dtk & selesai sebelum f1785
  for (const id of ['U1', 'E3'] as const) {
    const line = VOICE_LINES.find((l) => l.id === id)!;
    const words = line.text.trim().split(/\s+/).length;
    const wps = words / (line.end - line.start);
    assert.ok(wps >= 3.5 && wps <= 3.8, `${id} pacing=${wps.toFixed(3)} wps di luar [3.5, 3.8]`);
  }
  const e3 = VOICE_LINES.find((l) => l.id === 'E3')!;
  const u5 = VOICE_LINES.find((l) => l.id === 'U5')!;
  assert.ok(u5.start - e3.end >= 0.2 - 1e-9, `Jeda E3->U5 terlalu sempit (${(u5.start - e3.end).toFixed(3)}s)`);
  const u7 = VOICE_LINES.find((l) => l.id === 'U7')!;
  const u7Words = u7.text.trim().split(/\s+/).length;
  const u7Wps = u7Words / (u7.end - u7.start);
  assert.ok(u7Wps >= 3.5 && u7Wps <= 4.0, `U7 pacing=${u7Wps.toFixed(2)} wps di luar 3.5-4.0`);
  assert.ok(u7.end * 30 < EP06_LOOP_CUT_FRAME, `U7 end=${u7.end}s melewati loop cut`);
});
