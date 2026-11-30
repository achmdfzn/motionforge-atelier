import type { Word } from '../../engine';

export const EP06_FPS = 30;
/** Tepat 60,0 detik (20 × 90 frame = 1800 frame) untuk loop matematis & 4 platform 9:16. */
export const EP06_FRAMES = 1800;
/** 15 frame ekor hening tanpa subtitle agar hard-cut loop ke f0 bersih. */
export const EP06_LOOP_CUT_FRAME = 1785;

/** Opsional: ganti ke path WAV rekaman VO asli pengguna (mis. 'audio/ep06_vo.wav') saat siap. */
export const PREVIEW_VOICE: string | null = null;

export type VoiceLine = {
  id: string;
  speaker: 'bangUtoh' | 'buSiti' | 'dimas' | 'ebot' | 'arya' | 'oyen';
  start: number;
  end: number;
  text: string;
};

export const VOICE_LINES: readonly VoiceLine[] = [
  // B1 · Hook Mid-Action (0.0 - 3.5s)
  {
    id: 'U1',
    speaker: 'bangUtoh',
    start: 0.15,
    end: 3.45,
    text: 'Utang tiga ratus dua puluh ribu! Lelang laptop, mulai tiga ratus ribu!',
  },
  // B2 · Eskalasi #1: Bu Siti (3.5 - 12.0s)
  {
    id: 'S1',
    speaker: 'buSiti',
    start: 3.7,
    end: 8.3,
    text: 'Lima puluh ribu, To! Lumayan buat talenan bakwan, kemarin aja digeplak gak rusak!',
  },
  {
    id: 'U2',
    speaker: 'bangUtoh',
    start: 8.65,
    end: 11.75,
    text: 'Bu, ini laptop anak IT, bukan talenan gorengan!',
  },
  // B3 · Eskalasi #2: Debut Bang Dimas (12.0 - 21.0s)
  {
    id: 'D1',
    speaker: 'dimas',
    start: 12.2,
    end: 17.3,
    text: 'Gue berani seratus ribu deh, Bang! Asal di dalamnya udah ada file skripsi tinggal ganti nama!',
  },
  {
    id: 'E1',
    speaker: 'ebot',
    start: 17.65,
    end: 20.8,
    text: 'Penawaran tertinggi sementara seratus ribu. Masih kurang dua ratus dua puluh.',
  },
  // B4 · Eskalasi #3: Debut Mas Arya (Botak + Peci) (21.0 - 33.0s)
  {
    id: 'A1',
    speaker: 'arya',
    start: 21.3,
    end: 26.2,
    text: 'Bentar, sini gue cek dulu speknya… Lho?! Kok isinya cuma huruf m sama e doang?!',
  },
  {
    id: 'A2',
    speaker: 'arya',
    start: 26.6,
    end: 30.3,
    text: 'Gue tawar minus lima puluh ribu, ini mah beli masalah!',
  },
  {
    id: 'U3',
    speaker: 'bangUtoh',
    start: 30.65,
    end: 32.85,
    text: 'Ya ampun, bekas Si Oyen belum kehapus!',
  },
  // B5 · Twist Final: Si Oyen (33.0 - 43.0s)
  {
    id: 'E2',
    speaker: 'ebot',
    start: 33.25,
    end: 35.6,
    text: 'Tunggu, To… ada penawar terakhir nih.',
  },
  {
    id: 'O1',
    speaker: 'oyen',
    start: 36.1,
    end: 37.6,
    text: 'Meong.',
  },
  {
    id: 'U4',
    speaker: 'bangUtoh',
    start: 38.6,
    end: 42.8,
    text: 'Lima ribu sama ikan asin?! Yen, lo mau beli laptop gue apa bikin nasi kucing?!',
  },
  // B6 · Tekanan Deadline (43.0 - 50.0s)
  {
    id: 'E3',
    speaker: 'ebot',
    start: 43.15,
    end: 47.45,
    text: 'Kata Pak RT tenggat denda besok jam dua belas siang. Kalau gak lunas, motor kosan disita.',
  },
  {
    id: 'U5',
    speaker: 'bangUtoh',
    start: 47.65,
    end: 49.8,
    text: 'Hah?! Gue udah buntu beneran nih!',
  },
  // B7 · Interactive Choice (50.0 - 58.5s)
  {
    id: 'U6',
    speaker: 'bangUtoh',
    start: 50.25,
    end: 58.1,
    text: 'Nasib gue di tangan kalian! Komen A lepas ke Oyen, B ngamen bareng Ebot, atau C balik ke Bakmie!',
  },
  // B8 · CTA & Seamless Loop (58.4 - 59.45s — tempo 3.81 kata/dtk & hening di ekor loop f1785..1799)
  {
    id: 'U7',
    speaker: 'bangUtoh',
    start: 58.4,
    end: 59.45,
    text: 'Suara terbanyak tayang besok!',
  },
];

/** Bangun array Word per kata untuk auto lip-sync `talkAt` dan subtitle chunker. */
export const WORDS: Word[] = VOICE_LINES.flatMap((line) => {
  const tokens = line.text.trim().split(/\s+/);
  const dur = Math.max(0.15, line.end - line.start);
  const step = dur / Math.max(1, tokens.length);
  return tokens.map((tok, i) => ({
    text: tok,
    start: Number((line.start + i * step).toFixed(3)),
    end: Number((line.start + (i + 1) * step - 0.015).toFixed(3)),
    speaker: line.speaker,
  }));
});
