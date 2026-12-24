/** Satu kata narasi (detik). `speaker` opsional untuk produksi multi-suara, mis. "bangUtoh" | "tio". */
export type Word = { text: string; start: number; end: number; speaker?: string };
export type ShotTransition = 'cut' | 'flash' | 'dissolve' | 'wipe';

export type Shot = {
  id: string;
  from: number; // frame awal (inklusif)
  to: number;   // frame akhir (eksklusif)
  light: string;
  note?: string;
  /** Transisi masuk ke shot ini (default `'cut'`). Mendukung cross-dissolve (8-14f) & foreground wipe. */
  transition?: ShotTransition;
  /** Durasi transisi dalam frame (mis. 8-14 untuk `'dissolve'`/`'wipe'`, 4-6 untuk `'flash'`). */
  transitionFrames?: number;
};

export const secToFrame = (sec: number, fps: number) => Math.round(sec * fps);

/**
 * Frame tempat sebuah reaksi visual harus mendarat.
 * Aturan studio: reaksi muncul 0-3 frame SEBELUM kata yang memicunya.
 */
export const reactionFrame = (words: Word[], index: number, fps: number, lead = 2) =>
  Math.max(0, secToFrame(words[index].start, fps) - lead);

/** Shot aktif pada `frame`. Di celah antar shot: shot terakhir yang sudah mulai; sebelum shot pertama: shot pertama. */
export const shotAt = (shots: Shot[], frame: number): Shot => {
  const hit = shots.find((s) => frame >= s.from && frame < s.to);
  if (hit) return hit;
  let last = shots[0];
  for (const s of shots) if (s.from <= frame) last = s;
  return last;
};

/** Total durasi dari kata yang paling akhir selesai (suara bisa tumpang tindih) ditambah napas penutup. */
export const durationFromWords = (words: Word[], fps: number, tailSec = 1.2) =>
  words.length === 0 ? 0 : secToFrame(Math.max(...words.map((w) => w.end)) + tailSec, fps);
