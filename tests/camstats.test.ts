import test from 'node:test';
import assert from 'node:assert/strict';
import {
  REF_PUSH_CREEP,
  analyzeCamera,
  compareCameraToReference,
  frameMotion,
  moveSettle,
  type CamKey,
  type CamPose,
} from '../engine';

const BASE: CamPose = { pos: [0, 1.5, 3], look: [0, 1.3, 0], fov: 40, roll: 0 };

test('camstats: a static camera is 100 % hold with no moves', () => {
  const s = analyzeCamera([{ frame: 0, pose: BASE, cut: true, creepRate: 0 }], 90);
  assert.equal(s.holdPct, 100);
  assert.equal(s.movePct, 0);
  assert.equal(s.moves, 0);
  assert.equal(s.longestHoldFrames, 89);
});

test('camstats: frameMotion reads a pure zoom as push-in with no translation', () => {
  const m = frameMotion(BASE, { ...BASE, fov: BASE.fov * 0.99 });
  assert.ok(m);
  assert.ok(m.translation < 1e-6, `translation ${m.translation}`);
  assert.ok(m.zoomPct > 0, 'narrower fov must read as push in');
});

test('camstats: REF_PUSH_CREEP hold reads as a quiet push-in near the reference rate', () => {
  const s = analyzeCamera([{ frame: 0, pose: BASE, cut: true, creepRate: REF_PUSH_CREEP }], 90);
  assert.equal(s.movePct, 0);
  assert.equal(s.quietPushInPct, 100);
  assert.ok(Math.abs(s.quietZoomRate - 0.14) < 0.05, `quiet zoom rate ${s.quietZoomRate}`);
});

test('camstats: one moveSettle is one symmetric move', () => {
  const end: CamPose = { pos: [0.6, 1.5, 3], look: [0.6, 1.3, 0], fov: 40, roll: 0 };
  const keys: CamKey[] = [{ frame: 0, pose: BASE, cut: true, creepRate: 0 }, ...moveSettle(30, BASE, end, 24).slice(1)];
  const s = analyzeCamera(keys, 90);
  assert.equal(s.moves, 1);
  assert.equal(s.maskedFrames, 0);
  assert.ok(s.medianAttack !== null && s.medianRelease !== null);
  assert.ok(Math.abs((s.medianAttack ?? 0) - (s.medianRelease ?? 0)) <= 1, 'smootherstep glide is symmetric');
});

test('camstats: a hard cut is masked, not counted as a move', () => {
  const far: CamPose = { pos: [3, 2, 1], look: [0, 1, 0], fov: 30, roll: 0 };
  const keys: CamKey[] = [
    { frame: 0, pose: BASE, cut: true, creepRate: 0 },
    { frame: 45, pose: far, cut: true, creepRate: 0 },
  ];
  const s = analyzeCamera(keys, 90);
  assert.equal(s.maskedFrames, 1);
  assert.equal(s.moves, 0);
});

test('camstats: compare flags values outside the reference band', () => {
  const s = analyzeCamera([{ frame: 0, pose: BASE, cut: true, creepRate: 0 }], 90);
  const rows = compareCameraToReference(s);
  assert.equal(rows.find((r) => r.key === 'movePct')?.verdict, 'low');
  assert.equal(rows.find((r) => r.key === 'holdPct')?.verdict, 'high');
  assert.equal(rows.find((r) => r.key === 'quietZoomRate')?.verdict, 'info');
});

test('camstats: a negative creep hold reads as a quiet pull-out at the reference rate', () => {
  const s = analyzeCamera([{ frame: 0, pose: BASE, cut: true, creepRate: -REF_PUSH_CREEP }], 90);
  assert.equal(s.quietPushInPct, 0);
  assert.ok(Math.abs(s.quietZoomRate - 0.14) < 0.05, `quiet zoom rate ${s.quietZoomRate}`);
});

test('camstats: a cut key that keeps the same framing neither masks a frame nor splits a dead-still hold', () => {
  const same: CamKey[] = [
    { frame: 0, pose: BASE, cut: true, creepRate: 0 },
    { frame: 45, pose: { ...BASE }, cut: true, creepRate: 0 },
  ];
  const s = analyzeCamera(same, 90);
  assert.equal(s.maskedFrames, 0);
  assert.equal(s.longestHoldFrames, 89);
  // A roll-only jump and a same-size reframe (dolly zoom) are visible edits: still masked.
  const z = 0.5;
  const zoomed: CamPose = {
    pos: [BASE.look[0], BASE.look[1] + (BASE.pos[1] - BASE.look[1]) * z, BASE.look[2] + (BASE.pos[2] - BASE.look[2]) * z],
    look: BASE.look,
    fov: (2 * Math.atan(Math.tan((BASE.fov * Math.PI) / 360) / z) * 180) / Math.PI,
    roll: 0,
  };
  for (const pose of [{ ...BASE, roll: 6 }, zoomed]) {
    assert.equal(analyzeCamera([same[0], { ...same[1], pose }], 90).maskedFrames, 1);
  }
});
