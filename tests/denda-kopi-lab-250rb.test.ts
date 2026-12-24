import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
  ACTOR_H,
  ACTOR_W,
  ASPECT_9_16,
  CAT_H,
  CAT_W,
  DEFAULT_CREEP,
  actorFramingSubjects,
  actorHandWorldPos,
  cameraBasis,
  checkBillboardSweep,
  checkCounterVisibility,
  checkPropOverlap,
  checkSafeFraming,
  checkSightline,
  computeWalkState,
  projectPoint,
  sampleCamera,
  type FramingSubject,
  type NamedBox,
  type Vec3,
} from '../engine';
import { PRODUCTIONS } from '../productions/registry';
import { buildSubtitles, SUB_STACK } from '../productions/denda-kopi-lab-250rb/Production';
import {
  ABU_ACTOR,
  ACTORS,
  abuPosAt,
  actorPositionAt,
  aryaPosAt,
  bangUtohPosAt,
  catPoseFor,
  catTalkAt,
  poseFor,
  raraPosAt,
  type HumanActorId,
} from '../productions/denda-kopi-lab-250rb/cast';
import {
  DESK_PROP_BOXES_TIPPED,
  DESK_PROP_BOXES_UPRIGHT,
  DESK_PROPS,
  KAMPUS_ROOM_SHELL_NAMES,
  KAMPUS_SET_SPOTS,
  KP2_GLB_PAPER_BOX,
  KP2_LECT_CHAIR_BOX,
  KP2_LECT_DESK_BOX,
  WALK_CORRIDORS,
  resolveDeskPropState,
} from '../productions/denda-kopi-lab-250rb/set';
import {
  CAMS,
  DOF_TARGET,
  FPS,
  SHOTS,
  THUMB_CAM,
  TOTAL_FRAMES,
} from '../productions/denda-kopi-lab-250rb/shots';
import {
  THUMB_HEIGHT,
  THUMB_WIDTH,
  computeThumbFocalPx,
} from '../productions/denda-kopi-lab-250rb/Thumbnail';
import {
  BEATS,
  NONVERBAL,
  SHOT_FRAMES,
  VOICE_LINES,
  WORDS,
  type ShotId,
} from '../productions/denda-kopi-lab-250rb/words';

const PROD_DIR = join(process.cwd(), 'productions', 'denda-kopi-lab-250rb');

function dist3(a: Vec3, b: Vec3): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function loadKampusFurnitureBoxes(): NamedBox[] {
  const raw = JSON.parse(readFileSync(join(process.cwd(), 'public', 'sets', 'kampus.boxes.json'), 'utf8')) as {
    boxes: NamedBox[];
  };
  const shellSet = new Set<string>(KAMPUS_ROOM_SHELL_NAMES);
  return raw.boxes.filter((b) => !shellSet.has(b.name));
}

function humanSweepOpts(id: HumanActorId, frame: number, camPos: Vec3) {
  const p = poseFor(id, frame, camPos);
  return {
    tiered: true,
    leftArm: p.leftArm,
    rightArm: p.rightArm,
    leftProp: p.leftProp,
    rightProp: p.rightProp,
  };
}

function framingSubjectFor(actorId: HumanActorId | 'abu', frame: number, camPos: Vec3): FramingSubject {
  if (actorId === 'abu') {
    const p = abuPosAt(frame);
    return {
      name: 'abu',
      center: [p[0], p[1] + ABU_ACTOR.height * 0.62, p[2]],
      halfW: 0.22,
      halfH: 0.16,
      avoidSubtitle: true,
    };
  }
  const actor = ACTORS.find((a) => a.id === actorId)!;
  const pose = poseFor(actorId, frame, camPos);
  return actorFramingSubjects(
    [
      {
        name: actorId,
        position: actorPositionAt(actorId, frame),
        height: actor.height,
        pose,
        avoidSubtitle: true,
      },
    ],
    camPos,
  )[0];
}

// =============================================================================
// 1. Frame & Loop Math
// =============================================================================

test('1. Frame & Loop Math: 2700f % 90 === 0, 15 shot berurutan 0..2700, & loop kontinu f2699 === f0', () => {
  assert.equal(FPS, 30);
  assert.equal(TOTAL_FRAMES, 2700);
  assert.equal(TOTAL_FRAMES % 90, 0);
  assert.equal(SHOTS.length, 15);
  assert.equal(BEATS.length, 15);

  let cursor = 0;
  for (let i = 0; i < 15; i++) {
    const expectedId = `SH${String(i + 1).padStart(3, '0')}` as ShotId;
    const shot = SHOTS[i];
    const sf = SHOT_FRAMES[expectedId];
    const beat = BEATS[i];

    assert.equal(shot.id, expectedId);
    assert.equal(beat.shot, expectedId);
    assert.equal(shot.from, cursor, `${expectedId} must start contiguously at ${cursor}`);
    assert.equal(shot.from, sf.from);
    assert.equal(shot.to, sf.to);
    assert.equal(beat.from, sf.from);
    assert.equal(beat.to, sf.to);
    assert.ok(shot.to > shot.from, `${expectedId} must have positive duration`);
    cursor = shot.to;
  }
  assert.equal(cursor, TOTAL_FRAMES);

  // sampleCamera(CAMS, 2699) === sampleCamera(CAMS, 0)
  const cam0 = sampleCamera(CAMS, 0);
  const camEnd = sampleCamera(CAMS, 2699);
  for (let k = 0; k < 3; k++) {
    assert.ok(Math.abs(camEnd.pos[k] - cam0.pos[k]) < 1e-6, `cam pos[${k}] loop mismatch`);
    assert.ok(Math.abs(camEnd.look[k] - cam0.look[k]) < 1e-6, `cam look[${k}] loop mismatch`);
  }
  assert.ok(Math.abs(camEnd.fov - cam0.fov) < 1e-6, 'cam fov loop mismatch');
  assert.ok(Math.abs(camEnd.roll - cam0.roll) < 1e-6, 'cam roll loop mismatch');

  // Cast loop continuity: poseFor(id, 2699) & catPoseFor(2699) match f0 + open eyes on f0 & f2695..f2699
  for (const a of ACTORS) {
    assert.deepEqual(actorPositionAt(a.id, 2699), actorPositionAt(a.id, 0), `${a.id} position loop mismatch`);
    const p0 = poseFor(a.id, 0, cam0.pos);
    const pEnd = poseFor(a.id, 2699, camEnd.pos);
    assert.equal(pEnd.face, p0.face, `${a.id} face loop mismatch`);
    assert.equal(pEnd.stance, p0.stance, `${a.id} stance loop mismatch`);
    assert.equal(pEnd.gait, p0.gait, `${a.id} gait loop mismatch`);
    assert.equal(pEnd.leftArm, p0.leftArm, `${a.id} leftArm loop mismatch`);
    assert.equal(pEnd.rightArm, p0.rightArm, `${a.id} rightArm loop mismatch`);
    assert.equal(pEnd.hatPop ?? 0, p0.hatPop ?? 0, `${a.id} hatPop loop mismatch`);
    assert.ok(Math.abs((pEnd.yawDeg ?? 0) - (p0.yawDeg ?? 0)) < 1e-4, `${a.id} yawDeg loop mismatch`);
    assert.equal(p0.blink, 0, `${a.id} eyes must be open at f0`);
    for (let f = 2695; f <= 2699; f++) {
      assert.equal(poseFor(a.id, f).blink, 0, `${a.id} eyes must be open at f${f}`);
    }
  }

  assert.deepEqual(abuPosAt(2699), abuPosAt(0));
  const c0 = catPoseFor(0, cam0.pos);
  const cEnd = catPoseFor(2699, camEnd.pos);
  assert.equal(cEnd.face, c0.face);
  assert.equal(cEnd.stance, c0.stance);
  assert.equal(cEnd.yawDeg, c0.yawDeg);
  assert.equal(cEnd.headYawDeg, c0.headYawDeg);
  assert.equal(cEnd.pawRaise, c0.pawRaise);
  assert.equal(c0.blink, 0, 'abu eyes must be open at f0');
  assert.deepEqual(catTalkAt(0), { open: 0, shape: 'closed' });
  assert.deepEqual(catTalkAt(2699), { open: 0, shape: 'closed' });
  for (let f = 2695; f <= 2699; f++) {
    assert.equal(catPoseFor(f).blink, 0, `abu eyes must be open at f${f}`);
  }
});

// =============================================================================
// 2. Spatial & Framing Audit
// =============================================================================

const VISIBLE_CAST_BY_SHOT: Record<ShotId, Array<HumanActorId | 'abu'>> = {
  SH001: ['bangUtoh', 'arya', 'abu'],
  SH002: ['bangUtoh'],
  SH003: ['rara', 'bangUtoh', 'arya'],
  SH004: ['bangUtoh'],
  SH005: ['bangUtoh', 'arya', 'abu'],
  SH006: ['bangUtoh', 'arya', 'abu'],
  SH007: ['bangUtoh', 'arya', 'abu'],
  SH008: ['abu'],
  SH009: ['bangUtoh', 'arya', 'abu'],
  SH010: ['bangUtoh', 'abu'],
  SH011: ['bangUtoh', 'arya', 'abu'],
  SH012: ['bangUtoh', 'arya', 'abu'],
  SH013: [],
  SH014: ['rara', 'bangUtoh', 'arya', 'abu'],
  SH015: ['bangUtoh', 'arya', 'abu'],
};

test('2. Spatial & Framing Audit: safeFraming, sightline, billboardSweep, counterVisibility, propOverlap, clearance & reach', () => {
  const furnitureBoxes = loadKampusFurnitureBoxes();
  const deskObstForHumans = furnitureBoxes.filter((b) => b.name !== 'KP2_Floor');
  const humanW = 1.96 * (ACTOR_W / ACTOR_H);
  const raraW = 1.9 * (ACTOR_W / ACTOR_H);
  const abuW = ABU_ACTOR.height * (CAT_W / CAT_H);

  // `abu` sits at [2.30, 0.760, -2.55] on KP2_LectDesk: test against active desk props at frame `f` + KP2_LectChair + KP2_GLB_Paper
  const activeAbuObstacles = (frame: number): NamedBox[] => {
    const st = resolveDeskPropState(frame);
    const obs: NamedBox[] = [DESK_PROPS.boxSign.aabb, KP2_LECT_CHAIR_BOX, KP2_GLB_PAPER_BOX];
    if (st.kardusMie === 'closed-desk' || st.kardusMie === 'open-desk') obs.push(DESK_PROPS.kardusMie.aabb);
    if (st.drinkCup === 'upright-desk') obs.push(DESK_PROPS.drinkCup.uprightAabb);
    if (st.drinkCup === 'tipped-desk') obs.push(DESK_PROPS.drinkCup.tippedAabb);
    if (st.diegeticNote === 'flat-desk') obs.push(DESK_PROPS.diegeticNote.aabb);
    return obs;
  };

  // Collect Start, intermediate beat-reframes, SH010 crept f1907, and Land frames for every shot
  const keyFramesByShot = new Map<ShotId, Set<number>>();
  for (const shot of SHOTS) {
    keyFramesByShot.set(shot.id as ShotId, new Set<number>([shot.from, shot.to - 1]));
  }
  for (const ck of CAMS) {
    const sh = SHOTS.find((s) => ck.frame >= s.from && ck.frame < s.to);
    if (sh) keyFramesByShot.get(sh.id as ShotId)!.add(ck.frame);
  }
  keyFramesByShot.get('SH010')!.add(1907);

  for (const shot of SHOTS) {
    const sid = shot.id as ShotId;
    const frames = [...keyFramesByShot.get(sid)!].sort((a, b) => a - b);
    const visible = VISIBLE_CAST_BY_SHOT[sid];

    for (const f of frames) {
      const cam = sampleCamera(CAMS, f);

      if (sid === 'SH013') {
        // topDownInsert frames only 3D desk props
        const propSubjects: FramingSubject[] = [
          { name: 'BoxSign3D', center: DESK_PROPS.boxSign.position, halfW: 0.22, halfH: 0.04 },
          { name: 'KardusMie3D', center: [3.22, 0.88, -2.35], halfW: 0.17, halfH: 0.12 },
          { name: 'DrinkCup3D', center: DESK_PROPS.drinkCup.position, halfW: 0.08, halfH: 0.06 },
          { name: 'DiegeticNote3D', center: DESK_PROPS.diegeticNote.position, halfW: 0.17, halfH: 0.105 },
        ];
        const sf = checkSafeFraming(cam, propSubjects, ASPECT_9_16, 0.88, 0.88);
        assert.equal(sf.ok, true, `SH013 f${f} prop safeFraming failed: ${sf.violations.map((v) => v.message).join('; ')}`);
        continue;
      }

      // checkSafeFraming for visible actors
      const subjects = visible.map((id) => framingSubjectFor(id, f, cam.pos));
      const framing = checkSafeFraming(cam, subjects, ASPECT_9_16, 0.88, 0.88);
      assert.equal(
        framing.ok,
        true,
        `${sid} f${f} checkSafeFraming failed: ${framing.violations.map((v) => v.message).join('; ')}`,
      );

      // checkSightline (cam -> visible actors, excluding room shell; ignore KP2_LectChair for behind-desk or check furniture)
      for (const subj of subjects) {
        const sl = checkSightline(cam.pos, subj.center, furnitureBoxes, { targetRadius: 0.08 });
        assert.equal(
          sl.ok,
          true,
          `${sid} f${f} checkSightline blocked for ${subj.name}: ${sl.suggestedHideNames.join(', ')}`,
        );
      }

      // checkBillboardSweep(..., 0.04) across non-insert shots
      for (const id of visible) {
        if (id === 'abu') {
          const sweep = checkBillboardSweep(abuPosAt(f), abuW, ABU_ACTOR.height, cam.pos, activeAbuObstacles(f), 0.04);
          assert.equal(
            sweep.ok,
            true,
            `${sid} f${f} abu checkBillboardSweep failed: ${sweep.collisions.map((c) => c.message).join('; ')}`,
          );
        } else {
          const w = id === 'rara' ? raraW : humanW;
          const h = id === 'rara' ? 1.9 : 1.96;
          const sweep = checkBillboardSweep(
            actorPositionAt(id, f),
            w,
            h,
            cam.pos,
            deskObstForHumans,
            0.04,
            humanSweepOpts(id, f, cam.pos),
          );
          assert.equal(
            sweep.ok,
            true,
            `${sid} f${f} ${id} checkBillboardSweep failed: ${sweep.collisions.map((c) => c.message).join('; ')}`,
          );
        }
      }
    }
  }

  // checkCounterVisibility(..., 0.80, 0.32) & ZERO armPose: 'rest' behind/beside KP2_LectDesk & desk hand y >= 0.880 m
  for (let f = 0; f < TOTAL_FRAMES; f += 3) {
    const cam = sampleCamera(CAMS, f);
    const inInsert = f >= SHOT_FRAMES.SH013.from && f < SHOT_FRAMES.SH013.to;
    for (const id of ['bangUtoh', 'arya'] as const) {
      const pos = actorPositionAt(id, f);
      const nearDesk = pos[0] >= 1.2 && pos[2] <= -1.4;
      if (!nearDesk) continue;

      if (!inInsert) {
        if (id === 'bangUtoh') {
          // Bang Utoh stands in front of KP2_LectDesk (z > maxZ) -> torsoAboveCounter === 1.10 m >= 0.32 m
          const vis = checkCounterVisibility(pos, 1.96, KP2_LECT_DESK_BOX.max[1], 0.32, cam.pos, KP2_LECT_DESK_BOX.max[2]);
          assert.equal(vis.ok, true, `${id} f${f} checkCounterVisibility failed: ${vis.message}`);
          assert.ok(vis.torsoAboveCounter >= 0.32, `${id} f${f} torsoAboveCounter=${vis.torsoAboveCounter}`);
        } else {
          // Arya stands beside KP2_LectDesk (x < minX = 2.05) -> outside desk X footprint & torso unobstructed
          assert.ok(pos[0] < KP2_LECT_DESK_BOX.min[0], `arya f${f} x=${pos[0]} inside desk X span`);
          const slTorso = checkSightline(cam.pos, [pos[0], 0.95, pos[2]], [KP2_LECT_DESK_BOX], { targetRadius: 0.12 });
          assert.equal(slTorso.ok, true, `arya f${f} torso occluded by KP2_LectDesk`);
        }
      }

      const pose = poseFor(id, f, cam.pos);
      assert.notEqual(pose.leftArm, 'rest', `${id} f${f} leftArm must not be 'rest' near KP2_LectDesk`);
      assert.notEqual(pose.rightArm, 'rest', `${id} f${f} rightArm must not be 'rest' near KP2_LectDesk`);

      const lhW = actorHandWorldPos(id, pose, -1, pos, cam.pos, 1.96, { tiltComp: true, forwardOffset: 0.02 });
      const rhW = actorHandWorldPos(id, pose, 1, pos, cam.pos, 1.96, { tiltComp: true, forwardOffset: 0.02 });
      assert.ok(lhW[1] >= 0.88, `${id} f${f} left hand Y=${lhW[1].toFixed(3)} < 0.880 m`);
      assert.ok(rhW[1] >= 0.88, `${id} f${f} right hand Y=${rhW[1].toFixed(3)} < 0.880 m`);
    }
  }

  // checkPropOverlap (>= 0.030 m) for upright & tipped desk states
  const ovUpright = checkPropOverlap(DESK_PROP_BOXES_UPRIGHT, 0.03);
  assert.equal(ovUpright.ok, true, ovUpright.violations.map((v) => v.message).join('; '));
  const ovTipped = checkPropOverlap(DESK_PROP_BOXES_TIPPED, 0.03);
  assert.equal(ovTipped.ok, true, ovTipped.violations.map((v) => v.message).join('; '));

  // Pairwise actor clearance >= 0.60 m across sampled frames 0..2699
  for (let f = 0; f < TOTAL_FRAMES; f++) {
    const positions: Array<[string, Vec3]> = [
      ['bangUtoh', bangUtohPosAt(f)],
      ['arya', aryaPosAt(f)],
      ['rara', raraPosAt(f)],
      ['abu', abuPosAt(f)],
    ];
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const d = dist3(positions[i][1], positions[j][1]);
        assert.ok(
          d >= WALK_CORRIDORS.minPairwiseClearance,
          `f${f} pairwise distance ${positions[i][0]}<->${positions[j][0]} = ${d.toFixed(3)}m < 0.60m`,
        );
      }
    }
  }

  // Desk reach <= 0.60 m
  const reaches: Array<[string, Vec3, Vec3]> = [
    ['bangUtoh->KardusMie3D', KAMPUS_SET_SPOTS.bangUtohStepIn, DESK_PROPS.kardusMie.position],
    ['bangUtoh->DrinkCup3D', KAMPUS_SET_SPOTS.bangUtohStepIn, DESK_PROPS.drinkCup.position],
    ['arya->DiegeticNote3D', KAMPUS_SET_SPOTS.aryaStepIn, DESK_PROPS.diegeticNote.position],
    ['abu->DrinkCup3D', KAMPUS_SET_SPOTS.catDesk, DESK_PROPS.drinkCup.position],
  ];
  for (const [label, from, to] of reaches) {
    const xzDist = Math.hypot(from[0] - to[0], from[2] - to[2]);
    assert.ok(xzDist <= WALK_CORRIDORS.maxDeskReach, `${label} XZ reach ${xzDist.toFixed(3)}m > 0.60m`);
  }
});

// =============================================================================
// 3. Motion & NO_DEFAULT_PROP Audit
// =============================================================================

test('3. Motion & NO_DEFAULT_PROP Audit: handheld=0, steady camera (zero zoom/creep), planted gait, 360° SH004 & zero hand props', () => {
  // R1 Steady Camera: handheld: 0 & creepRate: 0 across ALL CAMS keys, constant FOV within each shot
  for (const ck of CAMS) {
    assert.equal(ck.handheld ?? 0, 0, `CAMS key at f${ck.frame} must have handheld: 0`);
    assert.equal(ck.creepRate ?? DEFAULT_CREEP, 0, `CAMS key at f${ck.frame} must have creepRate: 0 (no zoom/creep)`);
  }
  for (const s of SHOTS) {
    const f0Fov = sampleCamera(CAMS, s.from).fov;
    for (let f = s.from + 1; f < s.to; f++) {
      const fov = sampleCamera(CAMS, f).fov;
      assert.ok(Math.abs(fov - f0Fov) < 1e-6, `${s.id} f${f} fov drift ${fov} vs ${f0Fov}`);
    }
  }

  // computeWalkState yields gait: 'planted', zero XZ drift during stance === 'stand', & leftProp/rightProp === 'none'
  for (let f = 0; f < TOTAL_FRAMES; f++) {
    const cam = sampleCamera(CAMS, f).pos;
    for (const a of ACTORS) {
      const p = poseFor(a.id, f, cam);
      assert.equal(p.gait, 'planted', `${a.id} f${f} must use planted gait`);
      assert.equal(p.leftProp, 'none', `${a.id} f${f} must keep leftProp === 'none'`);
      assert.equal(p.rightProp, 'none', `${a.id} f${f} must keep rightProp === 'none'`);

      // Check zero XZ drift when stance === 'stand' (excluding shot-cut frame boundaries)
      const shot = SHOTS.find((s) => f >= s.from && f < s.to)!;
      if (p.stance === 'stand' && f > shot.from && f < shot.to - 1) {
        const prevPose = poseFor(a.id, f - 1, sampleCamera(CAMS, f - 1).pos);
        if (prevPose.stance === 'stand') {
          const curPos = actorPositionAt(a.id, f);
          const prevPos = actorPositionAt(a.id, f - 1);
          assert.equal(curPos[0], prevPos[0], `${a.id} f${f} XZ drift X while standing`);
          assert.equal(curPos[2], prevPos[2], `${a.id} f${f} XZ drift Z while standing`);
        }
      }
    }
  }

  // Spot-check computeWalkState directly on a walking segment
  const wsWalk = computeWalkState(bangUtohPosAt, 180, 1.96, sampleCamera(CAMS, 180).pos, {
    fps: FPS,
    startFrame: SHOT_FRAMES.SH002.from,
  });
  assert.equal(wsWalk.stance, 'walk');
  assert.equal(wsWalk.gait, 'planted');

  // SH004 (f477..f600) continuous yawDeg in [-45°, +55°] without pop
  let prevYaw: number | null = null;
  for (let f = 477; f <= 600; f++) {
    const p = poseFor('bangUtoh', f, sampleCamera(CAMS, f).pos);
    assert.ok(p.yawDeg !== undefined);
    assert.ok(p.yawDeg >= -45 - 1e-6 && p.yawDeg <= 55 + 1e-6, `SH004 f${f} yawDeg=${p.yawDeg} out of [-45, +55]`);
    if (prevYaw !== null) {
      assert.ok(p.yawDeg >= prevYaw - 1e-6, `SH004 f${f} yawDeg reversed`);
      assert.ok(Math.abs(p.yawDeg - prevYaw) <= 2.5, `SH004 f${f} yawDeg pop detected: ${prevYaw} -> ${p.yawDeg}`);
    }
    prevYaw = p.yawDeg;
  }
  assert.equal(poseFor('bangUtoh', 477).yawDeg, -45);
  assert.equal(poseFor('bangUtoh', 600).yawDeg, 55);

  // SH013 topDownInsert frames only 3D props (vertical downward camera targeting tabletop props)
  assert.ok(DOF_TARGET.SH013[1] < 0.85, 'SH013 DOF_TARGET must focus on tabletop 3D props');
  const sh013Props: FramingSubject[] = [
    { name: 'BoxSign3D', center: DESK_PROPS.boxSign.position, halfW: 0.22, halfH: 0.04 },
    { name: 'KardusMie3D', center: [3.22, 0.88, -2.35], halfW: 0.17, halfH: 0.12 },
    { name: 'DrinkCup3D', center: DESK_PROPS.drinkCup.position, halfW: 0.08, halfH: 0.06 },
    { name: 'DiegeticNote3D', center: DESK_PROPS.diegeticNote.position, halfW: 0.17, halfH: 0.105 },
  ];
  for (const f of [SHOT_FRAMES.SH013.from, 2289, SHOT_FRAMES.SH013.to - 1]) {
    const cam = sampleCamera(CAMS, f);
    const basis = cameraBasis(cam);
    assert.ok(basis.forward[1] < -0.999, `SH013 f${f} must be vertical topDownInsert`);
    assert.ok(cam.look[1] < 0.85, `SH013 f${f} look must target tabletop 3D props`);
    const sf = checkSafeFraming(cam, sh013Props, ASPECT_9_16, 0.88, 0.88);
    assert.equal(sf.ok, true, `SH013 f${f} 3D prop framing failed: ${sf.violations.map((v) => v.message).join('; ')}`);
  }
});

// File .wav sengaja di-gitignore, jadi tidak ada di checkout CI. Di lokal tetap wajib ada.
const AUDIO_OPTIONAL = Boolean(process.env.CI);

// =============================================================================
// 4. VO & Audio Contract
// =============================================================================

test('4. VO & Audio Contract: voice files, 19 non-overlapping lines, 0 abu words / 4 nonverbal, valid sfx.py keys & duck=false', () => {
  for (const rel of [
    'voice/words.json',
    'voice/timeline.json',
    'voice/rms.json',
    'voice/voice.wav',
    'audio/events.json',
    'audio/abu_meow_neg3st.wav',
  ]) {
    const full = join(PROD_DIR, rel);
    if (AUDIO_OPTIONAL && rel.endsWith('.wav') && !existsSync(full)) continue;
    assert.equal(existsSync(full), true, `Missing required asset: ${rel}`);
    assert.ok(statSync(full).size > 0, `Empty asset: ${rel}`);
  }

  const timeline = JSON.parse(readFileSync(join(PROD_DIR, 'voice/timeline.json'), 'utf8')) as {
    fps: number;
    totalFrames: number;
    lines: Array<{ id: string; speaker: string; startFrame: number; endFrame: number }>;
    nonverbal: Array<{ id: string; shot: string; speaker: string; startFrame: number; endFrame: number }>;
  };
  assert.equal(timeline.fps, 30);
  assert.equal(timeline.totalFrames, 2700);

  // All 19 lines (U1..U9, A1..A6, R1..R4) present & non-overlapping in 0..2700
  const expectedIds = [
    'U1', 'U2', 'U3', 'U4', 'U5', 'U6', 'U7', 'U8', 'U9',
    'A1', 'A2', 'A3', 'A4', 'A5', 'A6',
    'R1', 'R2', 'R3', 'R4',
  ];
  assert.equal(VOICE_LINES.length, 19);
  for (const id of expectedIds) {
    assert.ok(VOICE_LINES.some((l) => l.id === id), `Missing voice line ${id}`);
  }
  const sortedLines = [...VOICE_LINES].sort((a, b) => a.startFrame - b.startFrame);
  for (let i = 0; i < sortedLines.length; i++) {
    const cur = sortedLines[i];
    const sf = SHOT_FRAMES[cur.shot];
    assert.ok(cur.startFrame >= 0 && cur.endFrame <= 2700, `${cur.id} frame range out of 0..2700`);
    assert.ok(cur.startFrame < cur.endFrame, `${cur.id} invalid frame span`);
    assert.ok(cur.startFrame >= sf.from && cur.endFrame <= sf.to, `${cur.id} spills outside ${cur.shot}`);
    if (i > 0) {
      assert.ok(
        sortedLines[i - 1].endFrame <= cur.startFrame,
        `Lines ${sortedLines[i - 1].id} (${sortedLines[i - 1].endFrame}) and ${cur.id} (${cur.startFrame}) overlap`,
      );
    }
  }

  // abu has 0 spoken words and 4 nonverbal cues
  assert.equal(WORDS.filter((w) => w.speaker === 'abu').length, 0, 'abu must have 0 spoken words');
  assert.equal(NONVERBAL.length, 4);
  assert.deepEqual(
    NONVERBAL.map((n) => n.id),
    ['SFX-ABU-1', 'SFX-ABU-2', 'SFX-ABU-3', 'SFX-ABU-4'],
  );
  for (const nv of NONVERBAL) {
    assert.equal(nv.speaker, 'abu');
  }
  const sfxAbu1 = NONVERBAL.find((n) => n.id === 'SFX-ABU-1')!;
  assert.ok(sfxAbu1.endFrame < SHOT_FRAMES.SH001.to, `SFX-ABU-1 endFrame=${sfxAbu1.endFrame} must be < 102`);

  // Parse sound/sfx.py LIBRARY keys directly
  const sfxSrc = readFileSync(join(process.cwd(), 'sound', 'sfx.py'), 'utf8');
  const libMatch = sfxSrc.match(/LIBRARY\s*=\s*\{([\s\S]*?)\}/);
  assert.ok(libMatch, 'Failed to locate LIBRARY dict in sound/sfx.py');
  const validSfxKeys = new Set([...libMatch[1].matchAll(/"([a-zA-Z0-9_]+)"\s*:/g)].map((m) => m[1]));
  assert.ok(validSfxKeys.size >= 20);
  assert.equal(validSfxKeys.has('paper'), false);

  const eventsJson = JSON.parse(readFileSync(join(PROD_DIR, 'audio/events.json'), 'utf8')) as {
    totalFrames: number;
    loop?: unknown;
    events: Array<{ frame: number; sfx?: string; file?: string; duck?: boolean }>;
  };
  assert.equal(eventsJson.totalFrames, 2700);
  assert.equal('loop' in eventsJson, false, 'events.json must omit loop');

  const abuMeowEvents = eventsJson.events.filter((e) => e.file === 'audio/abu_meow_neg3st.wav');
  assert.equal(abuMeowEvents.length, 4);
  for (const ev of abuMeowEvents) {
    assert.equal(ev.duck, false, `abu event at f${ev.frame} must set duck: false`);
  }
  assert.ok(abuMeowEvents[0].frame < SHOT_FRAMES.SH001.to, 'first abu meow must be inside SH001 (< 102)');

  for (const ev of eventsJson.events) {
    if (ev.sfx !== undefined) {
      assert.notEqual(ev.sfx, 'paper');
      assert.ok(validSfxKeys.has(ev.sfx), `Invalid sfx.py LIBRARY key "${ev.sfx}" at f${ev.frame}`);
    }
  }
});

// =============================================================================
// 5. Thumbnail & Hygiene
// =============================================================================

test('5. Thumbnail & Hygiene: registry entries, THUMB_CAM focal/clearance, SUB_STACK subtitles, 0 __pycache__ & 0 .blend1', () => {
  const regIds = PRODUCTIONS.map((p) => p.meta.id);
  assert.ok(regIds.includes('denda-kopi-lab-250rb'), 'denda-kopi-lab-250rb not registered');
  assert.ok(regIds.includes('denda-kopi-lab-250rb-thumb'), 'denda-kopi-lab-250rb-thumb not registered');

  const toPx = (world: Vec3) => {
    const ndc = projectPoint(THUMB_CAM, world, ASPECT_9_16);
    return {
      x: (ndc.x * 0.5 + 0.5) * THUMB_WIDTH,
      y: (0.5 - ndc.y * 0.5) * THUMB_HEIGHT,
      depth: ndc.depth,
    };
  };

  // Focal point, abu & DrinkCup3D inside (450..700, 970..1220), left of bangUtoh & x < 920 px
  const focalPx = computeThumbFocalPx();
  const abuPx = toPx([KAMPUS_SET_SPOTS.catDesk[0], KAMPUS_SET_SPOTS.catDesk[1] + 0.25, KAMPUS_SET_SPOTS.catDesk[2]]);
  const cupPx = toPx(DESK_PROPS.drinkCup.position);
  const utohPx = toPx([KAMPUS_SET_SPOTS.bangUtohThumb[0], 1.25, KAMPUS_SET_SPOTS.bangUtohThumb[2]]);
  const aryaPx = toPx([KAMPUS_SET_SPOTS.aryaHold[0], 1.25, KAMPUS_SET_SPOTS.aryaHold[2]]);

  for (const [label, pt] of [
    ['THUMB_FOCAL_WORLD', focalPx],
    ['abu', abuPx],
    ['DrinkCup3D', cupPx],
  ] as const) {
    assert.ok(pt.x >= 450 && pt.x <= 700, `${label} x=${pt.x.toFixed(1)} outside 450..700`);
    assert.ok(pt.y >= 970 && pt.y <= 1220, `${label} y=${pt.y.toFixed(1)} outside 970..1220`);
    assert.ok(pt.x < utohPx.x, `${label} x=${pt.x.toFixed(1)} must be cleanly left of bangUtoh x=${utohPx.x.toFixed(1)}`);
  }
  assert.ok(utohPx.x < 920, `bangUtoh x=${utohPx.x.toFixed(1)} >= 920 px`);
  assert.ok(aryaPx.x < 920 && aryaPx.x > 0, `arya x=${aryaPx.x.toFixed(1)} out of safe zone`);

  // Subtitle chunks non-overlapping & SUB_STACK === 'label-above'
  assert.equal(SUB_STACK, 'label-above');
  const chunks = buildSubtitles(WORDS, FPS);
  assert.ok(chunks.length >= 19);
  for (let i = 0; i < chunks.length; i++) {
    assert.ok(chunks[i].from >= 0 && chunks[i].to <= TOTAL_FRAMES);
    assert.ok(chunks[i].to > chunks[i].from);
    assert.ok(chunks[i].text.trim().split(/\s+/).length <= 3);
    if (i < chunks.length - 1) {
      assert.ok(chunks[i].to <= chunks[i + 1].from, `Subtitle chunk ${i} overlaps chunk ${i + 1}`);
    }
  }

  // Workspace hygiene: 0 __pycache__ (excluding venv/node_modules/.git) and 0 .blend1 files
  const ignoredDirs = new Set(['.git', 'node_modules', '.venv-vo', '.venv']);
  const pycacheDirs: string[] = [];
  const blend1Files: string[] = [];

  function walk(dir: string) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (ignoredDirs.has(entry.name)) continue;
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === '__pycache__') {
          pycacheDirs.push(full);
        } else {
          walk(full);
        }
      } else if (entry.name.endsWith('.blend1')) {
        blend1Files.push(full);
      }
    }
  }
  walk(process.cwd());

  assert.deepEqual(pycacheDirs, [], `Found __pycache__ directories: ${pycacheDirs.join(', ')}`);
  assert.deepEqual(blend1Files, [], `Found .blend1 files: ${blend1Files.join(', ')}`);
});

// =============================================================================
// 6. Empirical Gate 2 Regression Guards
// =============================================================================

test('6. Empirical Regression Guards: dense f0..2699 spatial sweep, SH013 zero-2D-cast guard, thumbnail arrow clearance & clip edge RMS', () => {
  const furnitureBoxes = loadKampusFurnitureBoxes();
  const deskObstForHumans = furnitureBoxes.filter((b) => b.name !== 'KP2_Floor');
  const humanW = 1.96 * (ACTOR_W / ACTOR_H);
  const raraW = 1.9 * (ACTOR_W / ACTOR_H);
  const abuW = ABU_ACTOR.height * (CAT_W / CAT_H);

  const activeAbuObstacles = (frame: number): NamedBox[] => {
    const st = resolveDeskPropState(frame);
    const obs: NamedBox[] = [DESK_PROPS.boxSign.aabb, KP2_LECT_CHAIR_BOX, KP2_GLB_PAPER_BOX];
    if (st.kardusMie === 'closed-desk' || st.kardusMie === 'open-desk') obs.push(DESK_PROPS.kardusMie.aabb);
    if (st.drinkCup === 'upright-desk') obs.push(DESK_PROPS.drinkCup.uprightAabb);
    if (st.drinkCup === 'tipped-desk') obs.push(DESK_PROPS.drinkCup.tippedAabb);
    if (st.diegeticNote === 'flat-desk') obs.push(DESK_PROPS.diegeticNote.aabb);
    return obs;
  };

  // 6a. Dense frame-by-frame (step 1) safeFraming, sightline & billboardSweep for all visible cast
  let sh013ViewportCardLeaks = 0;
  for (let f = 0; f < TOTAL_FRAMES; f++) {
    const shot = SHOTS.find((s) => f >= s.from && f < s.to)!;
    const sid = shot.id as ShotId;
    const cam = sampleCamera(CAMS, f);

    if (sid === 'SH013') {
      for (const id of ['bangUtoh', 'arya', 'rara', 'abu'] as const) {
        const pos = actorPositionAt(id, f);
        const h = id === 'abu' ? ABU_ACTOR.height : id === 'rara' ? 1.9 : 1.96;
        const proj = projectPoint(cam, [pos[0], pos[1] + h * 0.5, pos[2]], ASPECT_9_16);
        if (proj.depth > 0 && Math.abs(proj.x) <= 1 && Math.abs(proj.y) <= 1) {
          sh013ViewportCardLeaks++;
        }
      }
      continue;
    }

    const visible = VISIBLE_CAST_BY_SHOT[sid];
    const subjects = visible.map((id) => framingSubjectFor(id, f, cam.pos));
    const framing = checkSafeFraming(cam, subjects, ASPECT_9_16, 0.88, 0.88);
    assert.equal(framing.ok, true, `${sid} f${f} dense checkSafeFraming failed: ${framing.violations.map((v) => v.message).join('; ')}`);

    for (const subj of subjects) {
      const sl = checkSightline(cam.pos, subj.center, furnitureBoxes, { targetRadius: 0.08 });
      assert.equal(sl.ok, true, `${sid} f${f} dense checkSightline blocked for ${subj.name}: ${sl.suggestedHideNames.join(', ')}`);
    }

    for (const id of visible) {
      if (id === 'abu') {
        const sw = checkBillboardSweep(abuPosAt(f), abuW, ABU_ACTOR.height, cam.pos, activeAbuObstacles(f), 0.04);
        assert.equal(sw.ok, true, `${sid} f${f} abu dense sweep failed: ${sw.collisions.map((c) => c.message).join('; ')}`);
      } else {
        const w = id === 'rara' ? raraW : humanW;
        const h = id === 'rara' ? 1.9 : 1.96;
        const sw = checkBillboardSweep(actorPositionAt(id, f), w, h, cam.pos, deskObstForHumans, 0.04, humanSweepOpts(id, f, cam.pos));
        assert.equal(sw.ok, true, `${sid} f${f} ${id} dense sweep failed: ${sw.collisions.map((c) => c.message).join('; ')}`);
      }
    }
  }

  // 6b. SH013 topDownInsert must exclude 2D ActorBillboard/CatBillboard from overhead 3D-props-only view
  if (sh013ViewportCardLeaks > 0) {
    const prodSrc = readFileSync(join(PROD_DIR, 'Production.tsx'), 'utf8');
    const renderBody = prodSrc.slice(prodSrc.indexOf('export const DendaKopiLab250rbProduction'));
    const hasSh013Guard =
      /SH013/.test(renderBody) &&
      /\{[^}]*(?:SH013|isTopDown|isInsert|topDown|hideCast|showCast|showActors|hide2d|show2d)[^}]*<ActorBillboard[\s\S]*?<CatBillboard/i.test(renderBody);
    assert.equal(
      hasSh013Guard,
      true,
      `SH013 topDownInsert has ${sh013ViewportCardLeaks} 2D actor midpoint projections inside viewport, but Production.tsx renders <ActorBillboard>/<CatBillboard> without guarding shot.id !== 'SH013'`,
    );
  }

  // 6c. Thumbnail curved arrow must not cross DiegeticNote3D in Thumbnail.tsx
  const thumbSrc = readFileSync(join(PROD_DIR, 'Thumbnail.tsx'), 'utf8');
  const focal = computeThumbFocalPx();
  const noteWorld = actorHandWorldPos('arya', {
    face: 'smug',
    blink: 0,
    talk: 0,
    stance: 'stand',
    gait: 'planted',
    leftArm: 'cross',
    rightArm: 'hold',
    leftProp: 'none',
    rightProp: 'none',
  }, 1, KAMPUS_SET_SPOTS.aryaHold, THUMB_CAM.pos, 1.96, { tiltComp: true, forwardOffset: 0.02 });
  const noteNdc = projectPoint(THUMB_CAM, noteWorld, ASPECT_9_16);
  const notePx = { x: (noteNdc.x * 0.5 + 0.5) * THUMB_WIDTH, y: (0.5 - noteNdc.y * 0.5) * THUMB_HEIGHT };

  // Extract quadratic Bezier arrow coordinates from Thumbnail.tsx if using M sx sy Q cx cy ex ey
  const ctrlMatch = thumbSrc.match(/const\s+ctrlX\s*=\s*(-?\d+(?:\.\d+)?)\s*;\s*const\s+ctrlY\s*=\s*(-?\d+(?:\.\d+)?)/);
  const startMatch = thumbSrc.match(/d=\{`M\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+Q\s+\$\{ctrlX\}\s+\$\{ctrlY\}\s+\$\{shaftEndX/);
  if (ctrlMatch && startMatch) {
    const sx = Number(startMatch[1]);
    const sy = Number(startMatch[2]);
    const cx = Number(ctrlMatch[1]);
    const cy = Number(ctrlMatch[2]);
    const tipXMatch = thumbSrc.match(/Math\.min\((\d+),\s*focal\.x\s*-\s*(\d+)\)/);
    const tipYMatch = thumbSrc.match(/Math\.min\((\d+),\s*focal\.y\s*-\s*(\d+)\)/);
    const tipX = tipXMatch ? Math.min(Number(tipXMatch[1]), focal.x - Number(tipXMatch[2])) : Math.max(470, Math.min(545, focal.x - 104));
    const tipY = tipYMatch ? Math.min(Number(tipYMatch[1]), focal.y - Number(tipYMatch[2])) : Math.max(995, Math.min(1165, focal.y - 12));
    const ex = tipX - 30;
    const ey = tipY - 12;
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const ax = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * cx + t * t * ex;
      const ay = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * cy + t * t * ey;
      const hitsNote = Math.abs(ax - notePx.x) < 50 && Math.abs(ay - notePx.y) < 30;
      assert.equal(
        hitsNote,
        false,
        `Thumbnail arrow at t=${t.toFixed(2)} (${ax.toFixed(1)}, ${ay.toFixed(1)}) crosses DiegeticNote3D (${notePx.x.toFixed(1)}, ${notePx.y.toFixed(1)})`,
      );
    }
  }

  // 6d. Saved voice/clips/*.wav first & last 20 ms RMS must be < -46.0 dBFS (SPEC.md §4.2)
  const clipsDir = join(PROD_DIR, 'voice', 'clips');
  const clipNames = AUDIO_OPTIONAL && !existsSync(clipsDir) ? [] : readdirSync(clipsDir);
  for (const fn of clipNames.filter((n) => n.endsWith('.wav')).sort()) {
    const buf = readFileSync(join(clipsDir, fn));
    const sr = buf.readUInt32LE(24);
    const dataOffset = buf.indexOf('data') + 8;
    const sampleCount = Math.floor((buf.length - dataOffset) / 2);
    const win20 = Math.min(sampleCount, Math.round(0.02 * sr));
    const calcDb = (startIdx: number) => {
      let sumSq = 0;
      for (let i = 0; i < win20; i++) {
        const s = buf.readInt16LE(dataOffset + (startIdx + i) * 2) / 32768;
        sumSq += s * s;
      }
      return 20 * Math.log10(Math.max(Math.sqrt(sumSq / win20), 1e-12));
    };
    const headDb = calcDb(0);
    const tailDb = calcDb(sampleCount - win20);
    assert.ok(headDb < -46.0, `${fn} head 20ms RMS ${headDb.toFixed(2)} dBFS >= -46.0 dBFS`);
    assert.ok(tailDb < -46.0, `${fn} tail 20ms RMS ${tailDb.toFixed(2)} dBFS >= -46.0 dBFS`);
  }
});
