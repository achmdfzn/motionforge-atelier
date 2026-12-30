import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ACTOR_SOLE_Y, actorHandPoint, actorHeadCenterY, actorReachFor, type ActorPose } from '../engine/cast/nusantara';
import { actorPoseKey } from '../engine/cast/ActorBillboard';
import { catPoseKey } from '../engine/cast/CatBillboard';

const base: ActorPose = { face: 'neutral', stance: 'stand', yawDeg: 90, leftArm: 'rest', rightArm: 'rest' };

test('actorReachFor mengunci tangan di titik lantai yang sama selama bungkuk dan jatuh', () => {
  const target = { x: 760, y: ACTOR_SOLE_Y - 16 };
  for (const extra of [{ lean: 78, hipShift: 6 }, { lean: 95, kneel: 0.45 }, { lean: 52, kneel: 1, shiftX: -335 }]) {
    for (const actor of ['bangUtoh', 'ebot', 'nay'] as const) {
      const pose = { ...base, ...extra };
      const pt = actorHandPoint(actor, { ...pose, rightHand: { reach: actorReachFor(actor, pose, target) } }, 1);
      assert.ok(Math.hypot(pt.x - target.x, pt.y - target.y) < 1e-6);
    }
  }
});

test('shiftX hanya menggeser gambar; titik tangan dan kepala di dunia tetap', () => {
  const a = actorHandPoint('ebot', { ...base, lean: 60 }, 1);
  const b = actorHandPoint('ebot', { ...base, lean: 60, shiftX: -300 }, 1);
  assert.deepEqual([a.x, a.y], [b.x, b.y]);
});

test('kneel menurunkan badan bertahap dan tidak berpengaruh di luar stance stand', () => {
  const at = (kneel: number) => actorHeadCenterY(1.9, { ...base, kneel }, 'bangUtoh');
  assert.ok(at(0) > at(0.5) && at(0.5) > at(1));
  assert.equal(at(0), actorHeadCenterY(1.9, base, 'bangUtoh'));
  const sit = { ...base, stance: 'sit' as const };
  assert.equal(actorHeadCenterY(1.9, { ...sit, kneel: 1 }), actorHeadCenterY(1.9, sit));
});

test('kunci pose memuat parameter baru supaya kartu digambar ulang', () => {
  for (const k of ['hipShift', 'kneel', 'shiftX'] as const) assert.notEqual(actorPoseKey(base), actorPoseKey({ ...base, [k]: 0.5 }));
  const cat = { face: 'neutral' as const, stance: 'stand' as const };
  for (const k of ['elongate', 'tailTilt', 'shiftX'] as const) assert.notEqual(catPoseKey(cat), catPoseKey({ ...cat, [k]: 0.5 }));
});
