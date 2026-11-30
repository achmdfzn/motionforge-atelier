import {
  CAST_PRESETS,
  blinkLidAt,
  clamp,
  computeWalkState,
  lerp,
  smootherstep,
  springPop,
  strikeEnvelope,
  talkAt,
  type ActorPose,
  type ArmPose,
  type CatPose,
  type Expression,
  type Vec3,
  type Word,
} from '../../engine';
import { EP06_SPOTS, type Ep06SetState } from './set';
import { EP06_FPS, EP06_LOOP_CUT_FRAME, WORDS } from './words';

export type Ep06ActorDef = {
  id: 'bangUtoh' | 'buSiti' | 'dimas' | 'ebot' | 'arya';
  preset: keyof typeof CAST_PRESETS;
  height: number;
};

export const ACTORS: readonly Ep06ActorDef[] = [
  { id: 'bangUtoh', preset: 'bangUtoh', height: 1.88 },
  { id: 'buSiti', preset: 'buSiti', height: 1.72 },
  { id: 'dimas', preset: 'dimas', height: 1.86 },
  { id: 'ebot', preset: 'ebot', height: 1.84 },
  { id: 'arya', preset: 'arya', height: 1.88 },
];

export const OYEN_HEIGHT = 0.44;
export const BREATH_PERIOD = 90;

/** Pre-bucket words per speaker sekali di load modul (nol `.filter()` per frame). */
const WORDS_BY: Record<string, Word[]> = {};
for (const w of WORDS) {
  const key = w.speaker ?? '';
  (WORDS_BY[key] ??= []).push(w);
}

function smoothWindow(frame: number, a: number, b: number, c: number, d: number): number {
  if (frame <= a || frame >= d) return 0;
  if (frame < b) return smootherstep((frame - a) / Math.max(1, b - a));
  if (frame > c) return 1 - smootherstep((frame - c) / Math.max(1, d - c));
  return 1;
}

function lampImpulse(frame: number, at: number, amp: number, len = 34): number {
  const d = frame - at;
  if (d < 0 || d >= len) return 0;
  const p = d / len;
  return Math.sin(p * Math.PI * 3.5) * Math.exp(-3.2 * p) * amp;
}

/** Envelope pop singkat untuk papan lelang saat bid berubah. */
function boardPulseAt(frame: number, triggers: readonly number[]): number {
  let maxPop = 0;
  for (const t of triggers) {
    if (frame >= t && frame < t + 14) {
      const p = springPop(frame, t, 1.14, 12);
      maxPop = Math.max(maxPop, Math.max(0, p - 1));
    }
  }
  return 1 + maxPop;
}

/** Jalur berjalan Mas Arya (`gait: 'planted'`) masuk menuju meja kiri di B4 (f630..680). */
function aryaPosAt(frame: number): Vec3 {
  if (frame < 630) return EP06_SPOTS.aryaStart;
  if (frame < 681) {
    const t = smootherstep((frame - 630) / 50);
    return [
      lerp(EP06_SPOTS.aryaStart[0], EP06_SPOTS.aryaInspect[0], t),
      0,
      lerp(EP06_SPOTS.aryaStart[2], EP06_SPOTS.aryaInspect[2], t),
    ];
  }
  return EP06_SPOTS.aryaInspect;
}

export function actorPositionAt(id: Ep06ActorDef['id'], frame: number): Vec3 | null {
  switch (id) {
    case 'bangUtoh':
      return EP06_SPOTS.utohStand;
    case 'buSiti':
      return EP06_SPOTS.buSitiCounter;
    case 'dimas':
      return EP06_SPOTS.dimasSeat;
    case 'ebot':
      return EP06_SPOTS.ebotStand;
    case 'arya':
      if (frame < 620 || frame >= 915) return null;
      return aryaPosAt(frame);
  }
}

export function setStateAt(frame: number): Ep06SetState {
  const w = (frame / BREATH_PERIOD) * Math.PI * 2;
  const hit0 = lampImpulse(frame, 2, 0.055, 34);
  const hitArya = lampImpulse(frame, 804, 0.036, 28);
  const bulbSwings: readonly [number, number, number] = [
    Math.sin(w) * 0.018 + hit0 + hitArya,
    Math.sin(w + 1.1) * 0.014 + hit0 * 0.75 - hitArya * 0.6,
    Math.sin(w + 2.2) * 0.018 + hit0 * 0.45 + hitArya * 0.4,
  ];

  // Hentakan laptop Frame 0 (jatuh f0..4 + micro-bounce f5..8) & angkat di f1786..1799 menyatu persis ke f0
  let laptopLiftY = 0;
  if (frame < 5) {
    laptopLiftY = (1 - smootherstep(frame / 4)) * 0.075;
  } else if (frame < 10) {
    const b = (frame - 5) / 5;
    laptopLiftY = Math.sin(b * Math.PI) * 0.016;
  } else if (frame >= 1786) {
    laptopLiftY = smootherstep((frame - 1786) / 13) * 0.075;
  }

  // Seamless loop reset papan lelang (f1758..1776) + layar/prop Oyen (f1755..1784) agar f1784 -> f1785 bebas pop & f1799 === f0!
  const inLoopReset = frame >= EP06_LOOP_CUT_FRAME;
  const boardResetDone = frame >= 1764;

  let boardTitle = 'LELANG: 300RB';
  let boardSubtitle = 'TARGET UTANG: 320RB';
  if (!boardResetDone) {
    if (frame >= 180 && frame < 440) {
      boardTitle = 'BID #1: 50RB';
      boardSubtitle = 'BU SITI (TALENAN)';
    } else if (frame >= 440 && frame < 810) {
      boardTitle = 'BID #2: 100RB';
      boardSubtitle = 'KURANG 220RB LAGI';
    } else if (frame >= 810 && frame < 1050) {
      boardTitle = 'BID #3: -50RB!';
      boardSubtitle = 'ERROR MMMMMEEEEE';
    } else if (frame >= 1050) {
      boardTitle = 'FINAL: 5RB!';
      boardSubtitle = '+ 2 IKAN ASIN OYEN';
    }
  }

  let boardScale = boardPulseAt(frame, [180, 440, 810, 1050]);
  if (frame >= 1758 && frame < 1764) {
    boardScale = lerp(1, 0.05, smootherstep((frame - 1758) / 6));
  } else if (frame >= 1764 && frame < 1776) {
    const rise = smootherstep(clamp((frame - 1764) / 7, 0, 1));
    const settle = clamp((frame - 1764) / 12, 0, 1);
    boardScale = lerp(0.05, 1, rise) + 0.12 * Math.sin(settle * Math.PI) * rise;
  }

  const oyenCodeOpacity =
    frame < 630
      ? 0
      : frame < 1755
        ? 1
        : frame < EP06_LOOP_CUT_FRAME
          ? 1 - smootherstep(clamp((frame - 1755) / 30, 0, 1))
          : 0;
  const oyenOfferT =
    frame < 1018
      ? 0
      : frame < 1064
        ? smootherstep(clamp((frame - 1018) / 46, 0, 1))
        : frame < 1755
          ? 1
          : frame < EP06_LOOP_CUT_FRAME
            ? 1 - smootherstep(clamp((frame - 1755) / 30, 0, 1))
            : 0;
  const oyenOfferScale =
    frame < 1018
      ? 0
      : frame < 1028
        ? smootherstep(clamp((frame - 1018) / 10, 0, 1))
        : frame < 1765
          ? 1
          : frame < EP06_LOOP_CUT_FRAME
            ? 1 - smootherstep(clamp((frame - 1765) / 20, 0, 1))
            : 0;
  const deadlineScale =
    frame >= 1290 && frame < 1500 ? springPop(frame, 1292, 1.12, 10) : 0;

  // Reveal sinkron 2f sebelum diucapkan Bang Utoh: A (f1560), B (f1622), C (f1680) + Active Highlight Pulse!
  const showChoices = frame >= 1558 && frame < 1762;
  const choiceFadeOut = frame >= 1748 ? 1 - smootherstep((frame - 1748) / 14) : 1;

  return {
    bulbSwings,
    laptopLiftY,
    showOyenCode: frame >= 630 && !inLoopReset,
    oyenCodeOpacity,
    boardTitle,
    boardSubtitle,
    boardScale,
    oyenOfferT,
    oyenOfferScale,
    deadlineScale,
    choiceScaleA: showChoices ? springPop(frame, 1560, 1.16, 12) * choiceFadeOut : 0,
    choiceScaleB: showChoices ? springPop(frame, 1622, 1.16, 12) * choiceFadeOut : 0,
    choiceScaleC: showChoices ? springPop(frame, 1680, 1.16, 12) * choiceFadeOut : 0,
    choiceActiveA: smoothWindow(frame, 1560, 1568, 1614, 1624),
    choiceActiveB: smoothWindow(frame, 1622, 1630, 1672, 1682),
    choiceActiveC: smoothWindow(frame, 1680, 1688, 1742, 1754),
  };
}

function talkFor(speaker: string, frame: number) {
  const spWords = WORDS_BY[speaker];
  if (!spWords || spWords.length === 0) return undefined;
  const sample = talkAt(spWords, frame, EP06_FPS, 1);
  return sample.open > 0.08 ? sample : undefined;
}

export function poseFor(id: Ep06ActorDef['id'], frame: number, camPos: Vec3): ActorPose | null {
  const talk = talkFor(id, frame);
  const breath = Math.sin((frame / BREATH_PERIOD) * Math.PI * 2);

  if (id === 'bangUtoh') {
    const slam = strikeEnvelope(frame, 2, { windup: 2, hold: 1, follow: 8 });
    const loopT = frame >= EP06_LOOP_CUT_FRAME ? smootherstep(clamp((frame - EP06_LOOP_CUT_FRAME) / 14, 0, 1)) : 0;
    let face: Expression = 'focus';
    if (frame < 24 || frame >= 1790) face = 'strain';
    else if (frame < 105) face = 'focus';
    else if (frame < 253) face = 'skeptical';
    else if (frame < 360) face = 'shock';
    else if (frame < 630) face = 'skeptical';
    else if (frame < 915) face = 'nervous';
    else if (frame < 990) face = 'sad';
    else if (frame < 1153) face = 'skeptical';
    else if (frame < 1290) face = 'shock';
    else if (frame < 1425) face = 'nervous';
    else if (frame < 1455) face = 'shock';
    else if (frame < 1500) face = 'strain';
    // Koreografi 4-fase B7: sad (pray) -> skeptical (A) -> idea (B) -> shock/nervous (C)
    else if (frame < 1560) face = 'sad';
    else if (frame < 1622) face = 'skeptical';
    else if (frame < 1680) face = 'idea';
    else if (frame < 1720) face = 'shock';
    else if (frame < 1755) face = 'nervous';
    else face = 'focus';

    const hatPop = Math.max(
      frame >= 253 && frame < 320 ? clamp(springPop(frame, 255, 0.9, 14) * (1 - smootherstep(clamp((frame - 292) / 26, 0, 1))), 0, 1) : 0,
      frame >= 1154 && frame < 1230 ? clamp(springPop(frame, 1156, 0.96, 14) * (1 - smootherstep(clamp((frame - 1198) / 28, 0, 1))), 0, 1) : 0,
      frame >= 1426 && frame < 1475 ? clamp(springPop(frame, 1428, 0.65, 12) * (1 - smootherstep(clamp((frame - 1452) / 20, 0, 1))), 0, 1) : 0,
    );

    let yawDeg = -18;
    if (frame >= 105 && frame < 360) yawDeg = 22;
    else if (frame >= 360 && frame < 630) yawDeg = 32;
    else if (frame >= 630 && frame < 1155) yawDeg = -36;
    else if (frame >= 1155 && frame < 1290) yawDeg = -26;
    else if (frame >= 1290 && frame < 1500) yawDeg = 16;
    else if (frame >= 1500 && frame < 1560) yawDeg = 2;
    else if (frame >= 1560 && frame < 1622) yawDeg = -10;
    else if (frame >= 1622 && frame < 1680) yawDeg = 10;
    else if (frame >= 1680 && frame < EP06_LOOP_CUT_FRAME) yawDeg = 4;
    else if (frame >= EP06_LOOP_CUT_FRAME) yawDeg = lerp(4, -18, loopT);

    let leftArm: ArmPose = 'hip';
    let rightArm: ArmPose = 'hip';
    if (frame < 105 || frame >= EP06_LOOP_CUT_FRAME) {
      leftArm = 'raise';
      rightArm = 'raise';
    } else if (frame >= 255 && frame < 360) {
      leftArm = 'raise';
      rightArm = 'point';
    } else if (frame >= 915 && frame < 990) {
      // B4 malu: bahu rileks, tangan bebas tinju kosong di tenggorokan
      leftArm = 'hip';
      rightArm = 'rest';
    } else if (frame >= 1155 && frame < 1290) {
      // B5 kaget 5RB: tangan kiri menunjuk ke arah Oyen di kiri layar tanpa menyilang tenggorokan
      leftArm = 'point';
      rightArm = 'raise';
    } else if (frame >= 1425 && frame < 1500) {
      leftArm = 'raise';
      rightArm = 'raise';
    } else if (frame >= 1500 && frame < 1560) {
      // Fase 1 B7: memohon ke penonton
      leftArm = 'pray';
      rightArm = 'pray';
    } else if (frame >= 1560 && frame < 1622) {
      // Fase 2 B7: tunjuk opsi A (kiri/Oyen)
      leftArm = 'point';
      rightArm = 'hip';
    } else if (frame >= 1622 && frame < 1680) {
      // Fase 3 B7: tunjuk opsi B (kanan/Ebot)
      leftArm = 'raise';
      rightArm = 'point';
    } else if (frame >= 1680 && frame < EP06_LOOP_CUT_FRAME) {
      // Fase 4 B7: panik opsi C (Bakmie)
      leftArm = 'raise';
      rightArm = 'raise';
    }

    const lean =
      slam.phase !== 'idle'
        ? slam.value * 5.2
        : frame >= EP06_LOOP_CUT_FRAME
          ? lerp(breath * 0.9, -2.6, loopT)
          : frame >= 1500 && frame < 1560
            ? 3.2 + breath * 0.6
            : frame >= 1155 && frame < 1240
              ? -3.0 + breath * 0.5
              : breath * 0.9;
    const headTilt =
      frame >= 1560 && frame < 1622
        ? -4.5
        : frame >= 1622 && frame < 1680
          ? 4.5
          : frame >= 915 && frame < 990
            ? -6.5
            : breath * 1.1;

    // D12 + D11: jaga tangan 'raise' bebas earcup headphone & transisi mulus f1784 ('raise') -> f1785..1799 ('raise') -> f0 ('raise') tanpa finger-pop
    const leftHand =
      frame >= EP06_LOOP_CUT_FRAME
        ? { dx: -34, dy: 16 }
        : frame >= 1155 && frame < 1290
          ? { front: true, dx: 4, dy: 8 }
          : leftArm === 'raise'
            ? { dx: -34, dy: 16 }
            : undefined;
    const rightHand =
      frame >= EP06_LOOP_CUT_FRAME
        ? { dx: lerp(34, 41, loopT), dy: lerp(16, 3, loopT) }
        : slam.phase !== 'idle'
          ? { dx: 34 - slam.value * 14, dy: 16 + slam.value * 26 }
          : rightArm === 'raise'
            ? { dx: 34, dy: 16 }
            : undefined;

    const utohFx =
      (frame >= 253 && frame < 360) || (frame >= 1153 && frame < 1290)
        ? ('shock' as const)
        : (frame >= 630 && frame < 915) || (frame >= 1425 && frame < 1560)
          ? ('sweat' as const)
          : ('none' as const);

    return {
      face,
      stance: 'stand',
      view: 'front',
      yawDeg,
      leftArm,
      rightArm,
      leftHand,
      rightHand,
      hatPop,
      lean,
      headTilt,
      blink: blinkLidAt(frame, 11),
      talk,
      fx: utohFx,
    };
  }

  if (id === 'buSiti') {
    const isSpeaking = frame >= 105 && frame < 255;
    const geplak = strikeEnvelope(frame, 196, { windup: 4, hold: 4, follow: 8 });
    const face: Expression = isSpeaking
      ? 'smug'
      : frame >= 800 && frame < 890
        ? 'shock'
        : frame >= 1090 && frame < 1240
          ? 'laugh'
          : 'happy';
    return {
      face,
      stance: 'stand',
      view: 'front',
      yawDeg: -14,
      leftArm: isSpeaking ? 'point' : 'hip',
      rightArm: 'hold',
      rightProp: 'sodet',
      rightHand:
        geplak.phase !== 'idle'
          ? {
              front: true,
              dx: 92 + geplak.value * 16,
              dy: 28 + geplak.value * 24,
              propTilt: geplak.value * ((24 * Math.PI) / 180),
            }
          : { front: true, dx: 92, dy: 28 },
      lean: geplak.phase !== 'idle' ? geplak.value * 3.5 : breath * 0.7,
      headTilt: isSpeaking ? 2.5 + breath * 1.0 : breath * 0.8,
      blink: blinkLidAt(frame, 37),
      talk,
    };
  }

  if (id === 'dimas') {
    const isSpeaking = frame >= 360 && frame < 525;
    const talkBob = talk ? Math.sin(frame * 0.22) : 0;
    return {
      face: isSpeaking ? 'smug' : frame >= 1090 && frame < 1240 ? 'laugh' : 'happy',
      stance: 'sit',
      sitHeight: 0.483,
      actorHeight: 1.86,
      view: 'front',
      yawDeg: -16,
      leftArm: isSpeaking ? 'point' : 'hip',
      rightArm: 'hold',
      rightProp: 'esteh',
      rightHand: talk
        ? { front: true, dx: 110 + talkBob * 2.5, dy: 42 - Math.abs(talkBob) * 2.5, propTilt: talkBob * 0.06 }
        : { front: true, dx: 110, dy: 42 },
      lean: isSpeaking ? -2.2 + breath * 0.6 : breath * 0.5,
      headTilt: isSpeaking ? -4.5 + breath * 1.2 : breath * 0.6,
      blink: blinkLidAt(frame, 61),
      talk,
    };
  }

  if (id === 'ebot') {
    const isDeadline = frame >= 1290 && frame < 1500;
    const isPointingBoard = (frame >= 525 && frame < 630) || (frame >= 990 && frame < 1040);
    const isWaveB7 = frame >= 1622 && frame < 1680;
    const face: Expression = isWaveB7
      ? 'happy'
      : frame >= 990 && frame < 1155
        ? 'idea'
        : frame >= 800 && frame < 915
          ? 'skeptical'
          : 'neutral';
    return {
      face,
      stance: 'stand',
      view: 'front',
      yawDeg: frame >= 525 && frame < 630 ? -14 : frame >= 360 && frame < 525 ? 12 : -12,
      leftArm: isWaveB7 ? 'wave' : isDeadline ? 'hold' : isPointingBoard ? 'point' : 'hip',
      rightArm: 'hold',
      rightProp: isDeadline ? 'none' : 'pen',
      leftHand: isDeadline ? { front: true, dx: -44, dy: 128 } : undefined,
      rightHand: isDeadline ? { front: true, dx: 64, dy: 128 } : undefined,
      lean: breath * 0.6,
      headTilt: isPointingBoard ? -2.5 : breath * 0.6,
      blink: blinkLidAt(frame, 83),
      talk,
    };
  }

  // Debut Mas Arya (kanon BOTAK + PECI + BUKU — sinkron dengan actorPositionAt: f620..914)
  if (id === 'arya') {
    if (frame < 620 || frame >= 915) return null;
    const walk = computeWalkState(aryaPosAt, frame, 1.88, camPos, {
      fps: EP06_FPS,
      idleYawDeg: 26,
    });
    const isWalking = frame >= 630 && frame < 681;
    // Snap-pop peci via springPop (2f lead sebelum f804!)
    const hatPop =
      frame >= 798 && frame < 890
        ? clamp(springPop(frame, 802, 0.98, 14) * (1 - smootherstep(clamp((frame - 860) / 28, 0, 1))), 0, 1)
        : 0;
    const face: Expression = frame < 793 ? 'focus' : frame < 865 ? 'shock' : 'skeptical';
    const turnT = frame >= 664 ? smootherstep(clamp((frame - 664) / 17, 0, 1)) : 0;
    const aryaYaw =
      frame >= 795
        ? lerp(26, 32, smootherstep(clamp((frame - 795) / 10, 0, 1)))
        : lerp(walk.yawDeg, 26, turnT);

    return {
      face,
      stance: isWalking ? walk.stance : 'stand',
      gait: 'planted',
      walkPhase: walk.walkPhase,
      strideBlend: isWalking ? walk.strideBlend : 0,
      view: 'front',
      yawDeg: aryaYaw,
      leftArm: isWalking ? walk.leftArm : frame >= 795 ? 'raise' : 'point',
      rightArm: isWalking ? walk.rightArm : 'hold',
      rightProp: 'book',
      rightHand: isWalking ? undefined : { dx: 36, dy: 24 },
      hatPop,
      lean: isWalking ? undefined : frame >= 795 && frame < 860 ? -3.8 : breath * 0.6,
      headTilt: isWalking ? undefined : frame >= 795 && frame < 860 ? -5.0 : breath * 0.8,
      blink: blinkLidAt(frame, 29),
      talk,
      fx: frame >= 796 && frame < 855 ? 'shock' : undefined,
    };
  }

  return null;
}

export function oyenPositionAt(): Vec3 {
  return EP06_SPOTS.oyenTable;
}

export function oyenPoseAt(frame: number): CatPose {
  const pushActive = frame >= 1025 && frame < 1106;
  const offerOptA = frame >= 1560 && frame < 1624;
  const slowBlink = frame >= 1068 && frame < 1082 ? 1 : blinkLidAt(frame, 43);
  const talk = talkFor('oyen', frame);

  let pawReach = 0;
  let pawAngle: number | undefined = undefined;
  let yawDeg = -10;

  if (pushActive) {
    const upT = smootherstep(clamp((frame - 1025) / 14, 0, 1));
    const downT = frame >= 1094 ? smootherstep(clamp((frame - 1094) / 11, 0, 1)) : 0;
    pawReach = frame >= 1094 ? lerp(0.9, 0, downT) : upT * 0.9;
    pawAngle = -38;
    yawDeg = frame >= 1094 ? lerp(-22, -10, downT) : lerp(-10, -22, upT);
  } else if (offerOptA) {
    const upT = smootherstep(clamp((frame - 1560) / 8, 0, 1));
    const downT = frame >= 1614 ? smootherstep(clamp((frame - 1614) / 9, 0, 1)) : 0;
    pawReach = frame >= 1614 ? lerp(0.72, 0, downT) : upT * 0.72;
    pawAngle = -38;
  }

  // Ear twitch reaktif saat gebrak meja f2 & Arya hatPop f804
  const earTwitch =
    frame >= 2 && frame < 16
      ? Math.sin((frame - 2) * 0.9) * 0.85
      : frame >= 804 && frame < 818
        ? Math.sin((frame - 804) * 0.9) * 0.75
        : 0;

  return {
    face: (frame >= 1025 && frame < 1290) || offerOptA ? 'smug' : 'neutral',
    stance: 'sit',
    view: 'front',
    yawDeg,
    pawRaise: pushActive || offerOptA ? 'right' : 'none',
    pawReach,
    pawAngle,
    earTwitch,
    lean: Math.sin((frame / BREATH_PERIOD) * Math.PI * 2) * 1.4,
    tailPhase: (frame / BREATH_PERIOD) * Math.PI * 2,
    blink: slowBlink,
    talk,
  };
}
