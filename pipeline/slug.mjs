// Validator slug tunggal untuk semua entry point pipeline (mjs, ts, dan mix.py memakai aturan yang sama).
// Tanpa dependensi Remotion agar bisa dipakai juga dari camstats.ts dan tes.
import { existsSync } from 'node:fs';
import path from 'node:path';

/** Kebab-case huruf kecil: huruf/angka, tanda hubung tunggal di antara segmen. Menolak `/`, `\`, `..`, huruf besar. */
export const SLUG_RE = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

/** Mengembalikan pesan error, atau null bila slug valid. */
export function validateSlug(slug) {
  if (typeof slug !== 'string' || !SLUG_RE.test(slug)) {
    return `Slug tidak valid: "${slug}". Pakai kebab-case huruf kecil (huruf, angka, tanda hubung tunggal), tanpa "/", "\\" atau "..".`;
  }
  return null;
}

/** Nama yang dicadangkan studio: tidak boleh jadi produksi baru. */
export const RESERVED_SLUGS = ['starter', 'registry', 'types', 'index', 'charlab'];

/** Pemeriksaan untuk `forge:new`: slug valid, tidak dicadangkan, dan tidak bentrok dengan berkas `productions/<slug>.ts`. */
export function checkNewSlug(slug, productionsDir) {
  const err = slug ? validateSlug(slug) : 'Slug wajib diisi.';
  if (err) return err;
  if (RESERVED_SLUGS.includes(slug)) {
    return `Slug "${slug}" dicadangkan oleh studio (${RESERVED_SLUGS.join(', ')}).`;
  }
  if (existsSync(path.join(productionsDir, `${slug}.ts`))) {
    return `productions/${slug}.ts sudah ada; slug "${slug}" akan bentrok dengan berkas itu. Pilih slug lain.`;
  }
  return null;
}
