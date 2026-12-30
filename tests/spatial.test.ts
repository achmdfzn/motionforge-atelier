import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  ACTOR_H,
  ACTOR_SOLE_Y,
  ASPECT_9_16,
  actorFramingSubjects,
  actorHeadCenterY,
  computeBillboardTiltX,
  boxFromCenter,
  boxFromFoot,
  checkBillboardSweep,
  checkCounterVisibility,
  checkPropOverlap,
  checkSafeFraming,
  checkScreenOcclusion,
  checkSightline,
  WARKOP_SPOT_META,
  type CamPose,
} from '../engine';

test('checkPropOverlap mendeteksi prop menembus, dempet (< minGap), dan meloloskan prop berjarak aman', () => {
  const laptop = boxFromFoot('laptop', [-1.56, 0.77, 0.49], 0.32, 0.24, 0.22);
  const cupClip = boxFromFoot('cup_clip', [-1.42, 0.77, 0.49], 0.09, 0.11, 0.09);
  const cupCrowded = boxFromFoot('cup_close', [-1.345, 0.77, 0.49], 0.09, 0.11, 0.09);
  const cupSafe = boxFromFoot('cup_safe', [-1.2, 0.77, 0.49], 0.09, 0.11, 0.09);

  const rClip = checkPropOverlap([laptop, cupClip], 0.03);
  assert.equal(rClip.ok, false);
  assert.equal(rClip.violations.length, 1);
  assert.equal(rClip.violations[0].penetrating, true);
  assert.ok(rClip.violations[0].distance < 0);

  const rCrowd = checkPropOverlap([laptop, cupCrowded], 0.03);
  assert.equal(rCrowd.ok, false);
  assert.equal(rCrowd.violations[0].penetrating, false);
  assert.ok(rCrowd.violations[0].distance >= 0 && rCrowd.violations[0].distance < 0.03);

  const rSafe = checkPropOverlap([laptop, cupSafe], 0.03);
  assert.equal(rSafe.ok, true);
  assert.equal(rSafe.violations.length, 0);
});

test('checkBillboardSweep: aman pada yaw 0° namun mendeteksi sapuan billboard pada yaw 45° dan 90°', () => {
  // Bangku tepat di belakang titik pijak karakter (z = 0.65..0.95); aktor berdiri di z = 1.06 (jarak bersih 0,11 m di sumbu Z).
  const bench = boxFromFoot('WK_BenchL_Top', [0, 0, 0.8], 1.4, 0.48, 0.3);
  const lampOverhead = boxFromCenter('WK_Lamp', [0, 2.75, 1.06], [0.3, 0.2, 0.3]);
  const actorPos: [number, number, number] = [0, 0, 1.06];
  const actorW = 1.15;
  const actorH = 1.75;

  // Kamera frontal (+Z, yaw 0°): bidang billboard sejajar X di z = 1.06 -> 0,11 m bersih dari bangku (margin 0,04 m)
  const front = checkBillboardSweep(actorPos, actorW, actorH, [0, 1.3, 3.5], [bench, lampOverhead], 0.04);
  assert.equal(front.ok, true);
  assert.ok(Math.abs(front.yawDeg) < 1e-6);

  // Kamera serong OTS 45° dari kanan-depan: ujung kanan billboard menyapu ke belakang (-Z) masuk ke bangku!
  const ots45 = checkBillboardSweep(actorPos, actorW, actorH, [2.0, 1.3, 3.06], [bench], 0.04);
  assert.equal(ots45.ok, false);
  assert.ok(Math.abs(ots45.yawDeg - 45) < 1);
  assert.equal(ots45.collisions[0].obstacle, 'WK_BenchL_Top');

  // Kamera samping 90° dari kanan (+X): billboard sejajar Z -> langsung menembus bangku!
  const side90 = checkBillboardSweep(actorPos, actorW, actorH, [2.5, 1.3, 1.06], [bench], 0.04);
  assert.equal(side90.ok, false);
  assert.ok(Math.abs(side90.yawDeg - 90) < 1);

  // Geser aktor cukup maju sehingga radius sapuan halfW + margin bersih dari bangku (z = 0.95 + 0.575 + 0.06 = 1.585)
  const safeSide = checkBillboardSweep([0, 0, 1.62], actorW, actorH, [2.5, 1.3, 1.62], [bench], 0.04);
  assert.equal(safeSide.ok, true);
});

test('checkCounterVisibility mendeteksi kepala tenggelam di balik konter dan meloloskan ergonomicBaseY', () => {
  const counterTopY = WARKOP_SPOT_META.counterKeeper?.counterTopY ?? 1.04;
  const ergoY = WARKOP_SPOT_META.counterKeeper?.ergonomicBaseY ?? 0.44;

  // Bug klasik Bu Siti di y = 0 (hanya kepala mengintip di atas konter WK_CounterTop = 0,97 m)
  const sunken = checkCounterVisibility([0.1, 0, -2.22], 1.65, counterTopY, 0.32);
  assert.equal(sunken.ok, false);
  assert.ok(sunken.torsoAboveCounter < 0, 'bahu berada di bawah permukaan konter');
  assert.ok(sunken.recommendedBaseY > 0.35 && sunken.recommendedBaseY <= ergoY);

  // Posisi ergonomis resmi (ergonomicBaseY = 0.44 m): bahu, dada atas & lengan tampak utuh ≥ 0,32 m
  const fixed = checkCounterVisibility([0.1, ergoY, -2.22], 1.65, counterTopY, 0.32);
  assert.equal(fixed.ok, true);
  assert.ok(fixed.torsoAboveCounter >= 0.32);
});

test('checkSafeFraming mendeteksi wajah/papan terpotong, di belakang kamera, dan tabrakan zona subtitle 9:16', () => {
  const cam: CamPose = { pos: [0, 1.2, 4.0], look: [0, 1.2, 0], fov: 40, roll: 0 };

  const good = checkSafeFraming(
    cam,
    [{ name: 'Wajah Utoh', center: [0, 1.35, 0], halfW: 0.25, halfH: 0.25, avoidSubtitle: true }],
    ASPECT_9_16,
    0.88,
    0.88,
  );
  assert.equal(good.ok, true);

  // Papan nama melampaui tepi kanan layar 9:16
  const croppedX = checkSafeFraming(
    cam,
    [{ name: 'WARKOP 24 JAM', center: [0.85, 1.4, 0], halfW: 0.45, halfH: 0.15 }],
    ASPECT_9_16,
    0.88,
    0.88,
  );
  assert.equal(croppedX.ok, false);
  assert.ok(croppedX.violations.some((v) => v.reason === 'croppedX'));

  // Subjek berada di belakang lensa kamera
  const behind = checkSafeFraming(
    cam,
    [{ name: 'Prop Belakang', center: [0, 1.2, 5.0], halfW: 0.2, halfH: 0.2 }],
    ASPECT_9_16,
  );
  assert.equal(behind.ok, false);
  assert.equal(behind.violations[0].reason, 'behindCamera');

  // Wajah jatuh tepat di zona subtitle 9:16 (NDC y ∈ [-0.76, -0.52])
  // Pada depth=4, fov=40 -> halfHeight = 4 * tan(20°) = 1.456 -> y = 1.2 - 0.64 * 1.456 ≈ 0.27
  const subOverlap = checkSafeFraming(
    cam,
    [{ name: 'Wajah Rendah', center: [0, 0.27, 0], halfW: 0.2, halfH: 0.15, avoidSubtitle: true }],
    ASPECT_9_16,
  );
  assert.equal(subOverlap.ok, false);
  assert.ok(subOverlap.violations.some((v) => v.reason === 'subtitleOverlap'));
});

test('checkSightline mendeteksi tiang di jalur kamera -> target dan mengurutkan suggestedHideNames dari yang terdekat', () => {
  const poleNear = boxFromFoot('KG_StreetPole_05', [0, 0, 3.0], 0.25, 5.0, 0.25);
  const signMid = boxFromFoot('WK_HangingSign', [0, 1.0, 1.5], 0.6, 0.6, 0.1);
  const poleSide = boxFromFoot('KG_StreetPole_Side', [3.0, 0, 2.0], 0.25, 5.0, 0.25);

  const blocked = checkSightline([0, 1.3, 5.0], [0, 1.3, 0], [signMid, poleSide, poleNear]);
  assert.equal(blocked.ok, false);
  assert.deepEqual(blocked.suggestedHideNames, ['KG_StreetPole_05', 'WK_HangingSign']);

  const clear = checkSightline([0, 1.3, 5.0], [0, 1.3, 0], [poleSide]);
  assert.equal(clear.ok, true);
  assert.deepEqual(clear.suggestedHideNames, []);
});

test('checkCounterVisibility: kamera tepat di bidang bibir konter dan lebih rendah dari konter dilaporkan terhalang', () => {
  const actor: [number, number, number] = [0.1, 0.44, -2.22];
  const low = checkCounterVisibility(actor, 1.65, 0.97, 0.32, [0, 0.6, -1.5], -1.5);
  assert.equal(low.ok, false, 'kamera di bawah bibir konter tidak bisa melihat torso');
  const high = checkCounterVisibility(actor, 1.65, 0.97, 0.32, [0, 1.5, -1.5], -1.5);
  assert.equal(high.effectiveCounterY, 0.97);
  // Kamera di sisi aktor tetap tidak terhalang.
  assert.equal(checkCounterVisibility(actor, 1.65, 0.97, 0.32, [0, 0.6, -2.0], -1.5).ok, true);
});

test('checkBillboardSweep: tembusan tetap gagal pada margin 0 (tegak & miring)', () => {
  const wall = boxFromCenter('wall', [0, 1, 0], [1, 2, 1]);
  const far = boxFromCenter('far', [0, 1, -3], [1, 2, 1]);
  for (const tiltX of [0, -0.35]) {
    assert.equal(checkBillboardSweep([0, 0, 0], 0.8, 1.9, [0, 1.5, 3], [wall], 0, { tiltX }).ok, false, `tilt ${tiltX}`);
    assert.equal(checkBillboardSweep([0, 0, 0], 0.8, 1.9, [0, 1.5, 3], [far], 0, { tiltX }).ok, true, `tilt ${tiltX}`);
  }
});

test('checkScreenOcclusion: penghalang kecil dijumlahkan (union) dan wajah di belakang lensa tidak lolos', () => {
  const cam: CamPose = { pos: [0, 1.5, 4], look: [0, 1.5, 0], fov: 40, roll: 0 };
  const face = { name: 'face', center: [0, 1.5, 0] as [number, number, number], halfW: 0.3, halfH: 0.28 };
  const post = (name: string, x: number) => ({ name, center: [x, 1.5, 1] as [number, number, number], halfW: 0.035, halfH: 0.4 });

  assert.equal(checkScreenOcclusion(cam, face, [post('a', 0)]).ok, true, 'satu tiang tipis (~16%) masih lolos');
  const many = checkScreenOcclusion(cam, face, [post('a', -0.12), post('b', 0), post('c', 0.12)]);
  assert.equal(many.ok, false);
  assert.equal(many.hits.length, 1);
  assert.ok(Math.abs(many.hits[0].overlapRatio - 0.4667) < 1e-3, `union ${many.hits[0].overlapRatio}`);
  assert.equal(checkScreenOcclusion(cam, face, [post('a', 0), post('b', 0)]).ok, true, 'tiang bertumpuk tidak dihitung dua kali');

  const behind = checkScreenOcclusion(cam, { ...face, center: [0, 1.5, 6] }, []);
  assert.equal(behind.ok, false);
});

test('checkSightline: tiang/kabel tipis di sela 5 ray tetap terdeteksi, yang di luar kerucut wajah tidak', () => {
  const cam: [number, number, number] = [0, 1.5, 4];
  const face: [number, number, number] = [0, 1.5, 0];
  const opts = { targetRadius: 0.13 };
  // Potongan di kuadran kanan-atas: tidak menyentuh ray pusat maupun ray tepi.
  const between = { name: 'KG_Cable', min: [0.04, 1.52, 0.4] as [number, number, number], max: [0.06, 3, 0.42] as [number, number, number] };
  const r = checkSightline(cam, face, [between], opts);
  assert.equal(r.ok, false);
  assert.deepEqual(r.suggestedHideNames, ['KG_Cable']);
  assert.ok(Math.abs(r.blockedBy[0].tEnter - 3.58 / 4) < 1e-6);
  // Tanpa radius: hanya ray pusat.
  assert.equal(checkSightline(cam, face, [between]).ok, true);
  // Di luar kerucut, di belakang wajah, dan di belakang kamera: bersih.
  for (const [min, max] of [
    [[0.14, 0, 0.4], [0.2, 3, 0.45]],
    [[-1, 0, -1], [1, 3, -0.5]],
    [[-1, 0, 4.5], [1, 3, 5]],
  ] as [[number, number, number], [number, number, number]][]) {
    assert.equal(checkSightline(cam, face, [{ name: 'clear', min, max }], opts).ok, true);
  }
});

test('actorFramingSubjects: pusat kepala mengikuti kartu <ActorBillboard> yang dirender (tiltX high-angle & lean)', () => {
  const h = 1.96;
  const pos: [number, number, number] = [0.4, 0.1, -0.3];
  const head = actorHeadCenterY(h);
  // Eye-level, tanpa camPos, dan tiltComp mati: identik dengan sebelumnya.
  const flat = [pos[0], pos[1] + head, pos[2]];
  assert.deepEqual(actorFramingSubjects([{ name: 'a', position: pos, height: h }])[0].center, flat);
  assert.deepEqual(actorFramingSubjects([{ name: 'a', position: pos, height: h }], [2, 1.5, 3])[0].center, flat);
  assert.deepEqual(actorFramingSubjects([{ name: 'a', position: pos, height: h, tiltComp: false }], [2, 6, 3])[0].center, flat);

  for (const cam of [[0.4, 1.5, 3], [0, 4.5, 3], [2.5, 6, 2], [-3, 5, -2]] as [number, number, number][]) {
    for (const lean of [0, 10, -7]) {
      // Hierarki yang sama dengan <ActorBillboard>: posisi -> yaw -> tiltX -> titik di kartu (kanvas diputar `lean` di pinggul).
      const root = new THREE.Group();
      root.position.set(...pos);
      root.rotation.y = Math.atan2(cam[0] - pos[0], cam[2] - pos[2]);
      const card = new THREE.Group();
      card.rotation.x = computeBillboardTiltX(pos, cam, h);
      root.add(card);
      root.updateMatrixWorld(true);
      const HIP = 638; // px kanvas: poros `lean` berdiri, diukur dari titik yang digambar `drawActor`
      const a = (lean * Math.PI) / 180;
      const up = HIP - (ACTOR_SOLE_Y - (head / h) * ACTOR_H);
      const local = new THREE.Vector3((Math.sin(a) * up * h) / ACTOR_H, ((ACTOR_SOLE_Y - HIP + Math.cos(a) * up) * h) / ACTOR_H, 0);
      const want = card.localToWorld(local).toArray();
      const got = actorFramingSubjects([{ name: 'a', position: pos, height: h, pose: { lean } }], cam)[0].center;
      got.forEach((v, k) => assert.ok(Math.abs(v - want[k]) < 0.005, `cam ${cam} lean ${lean}: ${got} != ${want}`));
    }
  }
});
