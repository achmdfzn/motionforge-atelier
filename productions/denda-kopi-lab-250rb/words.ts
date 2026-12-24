import type { TalkEvent, Word } from '../../engine';
import rawLines from './voice/lines.json';
import rawRms from './voice/rms.json';
import rawTimeline from './voice/timeline.json';
import rawWords from './voice/words.json';

export const FPS: number = rawTimeline.fps;
export const TOTAL_FRAMES: number = rawTimeline.totalFrames;

export type SpokenSpeaker = 'bangUtoh' | 'arya' | 'rara';
export type VoiceSpeaker = SpokenSpeaker | 'abu';

export type ShotId =
  | 'SH001'
  | 'SH002'
  | 'SH003'
  | 'SH004'
  | 'SH005'
  | 'SH006'
  | 'SH007'
  | 'SH008'
  | 'SH009'
  | 'SH010'
  | 'SH011'
  | 'SH012'
  | 'SH013'
  | 'SH014'
  | 'SH015';

export type ShotTiming = {
  from: number;
  to: number;
  fromSec: number;
  toSec: number;
};

export type VoiceLine = {
  id: string;
  shot: ShotId;
  beat: number;
  speaker: SpokenSpeaker;
  text: string;
  start: number;
  end: number;
  audibleStart: number;
  audibleEnd: number;
  startFrame: number;
  endFrame: number;
};

export type Beat = {
  beat: number;
  name: string;
  shot: ShotId;
  from: number;
  to: number;
  fromSec: number;
  toSec: number;
};

export type NonVerbal = TalkEvent & {
  id: string;
  line: string;
  shot: ShotId;
  beat: number;
  speaker: VoiceSpeaker;
  label: string;
  start: number;
  end: number;
  voiced: boolean;
};

export const WORDS: Word[] = rawWords as Word[];

export const BEATS: Beat[] = rawTimeline.beats.map((b) => ({
  beat: b.beat,
  name: b.name,
  shot: b.shot as ShotId,
  from: b.from,
  to: b.to,
  fromSec: b.fromSec,
  toSec: b.toSec,
}));

export const SHOTS_TIMING: Record<ShotId, ShotTiming> = Object.fromEntries(
  BEATS.map((b) => [b.shot, { from: b.from, to: b.to, fromSec: b.fromSec, toSec: b.toSec }]),
) as Record<ShotId, ShotTiming>;

export const SHOT_FRAMES: Record<ShotId, { from: number; to: number }> = Object.fromEntries(
  BEATS.map((b) => [b.shot, { from: b.from, to: b.to }]),
) as Record<ShotId, { from: number; to: number }>;

export const VOICE_LINES: VoiceLine[] = rawLines.map((l) => ({
  id: l.id,
  shot: l.shot as ShotId,
  beat: l.beat,
  speaker: l.speaker as SpokenSpeaker,
  text: l.text,
  start: l.start,
  end: l.end,
  audibleStart: l.audibleStart,
  audibleEnd: l.audibleEnd,
  startFrame: l.startFrame,
  endFrame: l.endFrame,
}));

export const NONVERBAL: NonVerbal[] = rawTimeline.nonverbal.map((nv) => ({
  id: nv.id,
  line: nv.line,
  shot: nv.shot as ShotId,
  beat: nv.beat,
  speaker: nv.speaker as VoiceSpeaker,
  kind: nv.kind,
  label: nv.label,
  start: nv.start,
  end: nv.end,
  startFrame: nv.startFrame,
  endFrame: nv.endFrame,
  voiced: nv.voiced,
}));

export const beatAt = (frame: number): Beat =>
  BEATS.find((b) => frame >= b.from && frame < b.to) ?? BEATS[BEATS.length - 1];

export const wordsOf = (speaker: VoiceSpeaker): Word[] =>
  WORDS.filter((w) => (w.speaker ?? 'bangUtoh') === speaker);

export const lineById = (id: string): VoiceLine => {
  const line = VOICE_LINES.find((x) => x.id === id);
  if (!line) throw new Error(`Baris suara ${id} tidak ada di VOICE_LINES`);
  return line;
};

const RMS_BY_SPEAKER = rawRms.speakers as Record<SpokenSpeaker, number[]>;

/**
 * Amplitudo RMS per frame (0..1) dari `voice/rms.json` untuk `talkGated`.
 */
export const rmsAt = (speaker: VoiceSpeaker, frame: number, fps = FPS): number => {
  if (speaker === 'abu') return 0;
  const arr = RMS_BY_SPEAKER[speaker];
  if (!arr || arr.length === 0) return 0;
  const idx = fps === rawRms.fps ? Math.round(frame) : Math.round((frame * rawRms.fps) / fps);
  if (idx < 0 || idx >= arr.length) return 0;
  return arr[idx] ?? 0;
};

/**
 * Berkas suara untuk PRATINJAU di studio saja (`null` = tanpa suara).
 * Render akhir memakai `mix.wav` lewat `npm run mux`.
 */
export const PREVIEW_VOICE: string | null = null;
