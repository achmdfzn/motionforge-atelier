import { bundle } from '@remotion/bundler';
import { selectComposition } from '@remotion/renderer';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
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

export const outDir = (slug, ...parts) => {
  const d = path.join(ROOT, 'out', slug, ...parts);
  mkdirSync(d, { recursive: true });
  return d;
};
