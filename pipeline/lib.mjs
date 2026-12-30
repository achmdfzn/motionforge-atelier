import { bundle } from '@remotion/bundler';
import { selectComposition } from '@remotion/renderer';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Config.setChromiumOpenGlRenderer di remotion.config.ts hanya berlaku untuk CLI. API Node butuh opsi ini. */
export const CHROMIUM = { gl: 'angle' };

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Bundle Remotion menyalin folder public/ ke temp. Arahkan temp ke disk besar lewat REMOTION_TMP. */
export function useBigTemp() {
  const dir = process.env.REMOTION_TMP || path.join(tmpdir(), 'motionforge-tmp');
  mkdirSync(dir, { recursive: true });
  process.env.TEMP = process.env.TMP = process.env.TMPDIR = dir;
  return dir;
}

/**
 * Parser argumen CLI deterministik:
 * - Mendukung `--key=value` dan `--key value`
 * - Flag yang terdaftar di `opts.booleans` tidak pernah menelan argumen posisional sesudahnya (mis. `--png ep02`)
 */
export function parseArgs(argv, opts = {}) {
  const boolSet = new Set(opts.booleans ?? []);
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--') {
      args._.push(...argv.slice(i + 1));
      break;
    }
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq !== -1) {
        args[a.slice(2, eq)] = a.slice(eq + 1);
      } else {
        const key = a.slice(2);
        if (boolSet.has(key)) {
          args[key] = true;
        } else {
          const next = argv[i + 1];
          if (next === undefined || next.startsWith('--')) {
            args[key] = true;
          } else {
            args[key] = next;
            i++;
          }
        }
      }
    } else {
      args._.push(a);
    }
  }
  return args;
}

export function requireFiniteNumber(raw, fallback, label, { min = -Infinity, max = Infinity } = {}) {
  if (raw === undefined) return fallback;
  if (raw === true || raw === '') {
    console.error(`Flag --${label} membutuhkan nilai angka.`);
    process.exit(1);
  }
  const n = Number(raw);
  if (!Number.isFinite(n) || n < min || n > max) {
    console.error(`Nilai --${label} tidak valid: ${raw}`);
    process.exit(1);
  }
  return n;
}

/** Batas tunggu `delayRender` bawaan (ms). Bawaan Remotion 30 dtk terlalu pendek untuk `kampung.glb` pada render dingin. */
export const DEFAULT_TIMEOUT_MS = 120000;

export const parseTimeout = (raw) =>
  Math.round(requireFiniteNumber(raw, DEFAULT_TIMEOUT_MS, 'timeout', { min: 10000, max: 600000 }));

/** Aman dihapus hanya bila `dir` adalah bundle Remotion yang berada langsung di dalam folder temp studio. */
export function isOwnBundleDir(dir, tempRoot) {
  const rel = path.relative(path.resolve(tempRoot), path.resolve(dir));
  return rel.startsWith('remotion-webpack-bundle-') && !rel.includes(path.sep);
}

/** Hapus bundle milik proses ini saat selesai, gagal, atau Ctrl+C. Tiap bundle menyalin seluruh `public/`. */
function removeBundleOnExit(dir, tempRoot) {
  if (!isOwnBundleDir(dir, tempRoot)) return;
  process.once('exit', () => {
    try {
      rmSync(dir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    } catch (err) {
      console.warn(`Bundle sementara tidak terhapus: ${dir} (${err.message})`);
    }
  });
  process.once('SIGINT', () => process.exit(130));
}

export async function prepare(slug, { timeoutInMilliseconds = DEFAULT_TIMEOUT_MS } = {}) {
  const tempRoot = useBigTemp();
  // Folder dibuat & didaftarkan sebelum bundling supaya build yang gagal pun ikut dibersihkan.
  const bundleDir = mkdtempSync(path.join(tempRoot, 'remotion-webpack-bundle-'));
  removeBundleOnExit(bundleDir, tempRoot);
  const serveUrl = await bundle({ entryPoint: path.join(ROOT, 'studio/index.ts'), outDir: bundleDir });
  const composition = await selectComposition({ serveUrl, id: slug, chromiumOptions: CHROMIUM, timeoutInMilliseconds });
  return { serveUrl, composition };
}

/** Semua ID komposisi (huruf kecil) di `productions/<folder>/index.ts`, plus pasangan `-thumb`-nya. */
export function productionIds(dir = path.join(ROOT, 'productions')) {
  const ids = new Set();
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, e.name, 'index.ts');
    if (!e.isDirectory() || !existsSync(file)) continue;
    for (const m of readFileSync(file, 'utf8').matchAll(/\bid:\s*['"]([^'"]+)['"]/g)) {
      const id = m[1].toLowerCase();
      ids.add(id).add(`${id}-thumb`);
    }
  }
  return ids;
}

import { validateSlug } from './slug.mjs';

export { SLUG_RE, validateSlug } from './slug.mjs';

export function requireSlug(slug) {
  const err = validateSlug(slug);
  if (err) {
    console.error(err);
    process.exit(1);
  }
  return slug;
}

/** R3F membatasi devicePixelRatio ke 2, jadi skala di atas 2 hanya membuang waktu render tanpa menambah detail. */
export const SCALE_MAX = 2;

export function checkScale(n) {
  if (n > SCALE_MAX) {
    return `--scale ${n} melampaui ${SCALE_MAX}: R3F membatasi devicePixelRatio ke ${SCALE_MAX}, skala di atas itu tidak menambah detail. Pakai --scale <= ${SCALE_MAX} (mis. 1.3333 untuk supersample 2K).`;
  }
  return null;
}

export function parseScale(raw, fallback, min) {
  const n = requireFiniteNumber(raw, fallback, 'scale', { min });
  const err = checkScale(n);
  if (err) {
    console.error(err);
    process.exit(1);
  }
  return n;
}

/** Path sementara di folder yang sama dengan target (rename tetap atomik). Ekstensi dipertahankan agar muxer ffmpeg terdeteksi. */
export function tempPathFor(target) {
  const { dir, name, ext } = path.parse(target);
  return path.join(dir, `.${name}.tmp-${process.pid}${ext}`);
}

const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

/** Rename dengan coba ulang singkat untuk EPERM/EBUSY (Windows: file target masih dibuka pemutar/antivirus). */
export function renameWithRetry(from, to, { attempts = 20, delayMs = 150 } = {}) {
  for (let i = 1; ; i++) {
    try {
      renameSync(from, to);
      return;
    } catch (err) {
      if (!['EPERM', 'EBUSY'].includes(err.code) || i >= attempts) throw err;
      sleepSync(delayMs);
    }
  }
}

/** Pindahkan keluaran sementara ke target final (rename atomik, dengan coba ulang untuk EPERM/EBUSY). */
export function commitTemp(tmp, target) {
  renameWithRetry(tmp, target);
}

/**
 * Pelindung file sementara: dihapus saat proses keluar (gagal, exit, Ctrl+C) kecuali sudah di-`disarm()` setelah rename.
 * Target final tidak pernah disentuh sebelum rename berhasil.
 */
export function tempGuard(tmp) {
  const cleanup = () => {
    try {
      rmSync(tmp, { force: true });
    } catch {
      /* file sementara yang gagal dihapus tidak boleh menutupi error asli */
    }
  };
  const onSigint = () => process.exit(130);
  process.once('exit', cleanup);
  process.once('SIGINT', onSigint);
  const disarm = () => {
    process.removeListener('exit', cleanup);
    process.removeListener('SIGINT', onSigint);
  };
  return {
    discard() {
      cleanup();
      disarm();
    },
    disarm,
  };
}

/** Tulis `target` secara atomik: `produce(tmp)` menulis ke path sementara, lalu rename bila berhasil. */
export async function writeAtomically(target, produce) {
  mkdirSync(path.dirname(target), { recursive: true });
  const tmp = tempPathFor(target);
  const guard = tempGuard(tmp);
  try {
    await produce(tmp);
    if (!existsSync(tmp)) throw new Error(`keluaran sementara tidak dibuat: ${tmp}`);
    renameWithRetry(tmp, target);
    guard.disarm();
  } catch (err) {
    guard.discard();
    throw err;
  }
}

/** Durasi container (detik) lewat ffprobe. Null bila ffprobe gagal atau durasi tidak valid. */
export function probeDuration(file) {
  const r = spawnSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file],
    { encoding: 'utf8' },
  );
  if (r.error || r.status !== 0) return null;
  const v = Number(String(r.stdout).trim());
  return Number.isFinite(v) && v > 0 ? v : null;
}

export const MUX_TRIM_TOLERANCE_SEC = 0.1;
export const MUX_SHORT_WARN_SEC = 0.5;

/**
 * Rencana durasi mux. Audio lebih panjang dari video > 0,1 dtk = ekor VO terpotong -> gagal kecuali `allowTrim`.
 * Audio lebih pendek > 0,5 dtk -> peringatan (sisanya diisi hening oleh apad).
 */
export function planMux({ videoSec, audioSec, allowTrim = false }) {
  const diff = audioSec - videoSec;
  const warnings = [];
  if (diff > MUX_TRIM_TOLERANCE_SEC) {
    if (!allowTrim) {
      return {
        error:
          `audio (${audioSec.toFixed(3)} dtk) lebih panjang ${diff.toFixed(3)} dtk dari video (${videoSec.toFixed(3)} dtk), ` +
          `sehingga ${diff.toFixed(3)} dtk di akhir VO akan terpotong. Perbaiki durasi gambar atau VO; ` +
          'pakai --allow-trim bila pemotongan itu memang disengaja.',
        warnings,
      };
    }
    warnings.push(`audio dipotong ${diff.toFixed(3)} dtk di akhir (--allow-trim).`);
  } else if (-diff > MUX_SHORT_WARN_SEC) {
    warnings.push(`audio ${(-diff).toFixed(3)} dtk lebih pendek dari video; sisanya diisi hening.`);
  }
  return { error: null, warnings };
}

export const outDir = (slug, ...parts) => {
  const err = validateSlug(slug);
  if (err) throw new Error(err);
  const base = path.resolve(ROOT, 'out');
  const d = path.resolve(base, slug, ...parts);
  if (!d.startsWith(base + path.sep)) throw new Error(`lokasi keluaran di luar out/: ${d}`);
  mkdirSync(d, { recursive: true });
  return d;
};
