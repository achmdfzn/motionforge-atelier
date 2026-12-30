import type { NamedBox } from '../core/spatial';

export type SetBoxesManifest = {
  set: string;
  count: number;
  boxes: NamedBox[];
};

const stripNodePunct = (s: string) => s.replace(/[\[\].:/]/g, '');

/** Aturan nama `hideNames` untuk audit & dressing (padanan browser-safe tanpa three dari `GlbSet.tsx:shouldHideGlbNode`). */
export function matchesHideName(name: string, hideNames?: readonly string[]): boolean {
  if (!hideNames || hideNames.length === 0) return false;
  const cleanName = stripNodePunct(name);
  return hideNames.some((raw) => {
    const h = raw.trim();
    if (!h) return false;
    if (name.startsWith(h)) return true;
    const ch = stripNodePunct(h);
    return ch !== '' && cleanName.startsWith(ch);
  });
}

/**
 * Sidecar hanya menandai mesh tembus pandang (`transparent: true`); tanpa tanda berarti padat. Dibuat eksplisit di sini agar
 * `checkSightline` tidak menebak dari nama (`KP2_WinGlass` opaque di GLB dan dirender padat oleh `GlbSet`).
 */
export function normalizeSetBoxes(boxes: readonly NamedBox[]): NamedBox[] {
  return boxes.map((b) => ({ ...b, transparent: b.transparent === true }));
}

/**
 * Filter manifest AABB set berdasarkan `hideNames` (mendukung pencocokan prefix nama Blender mentah
 * maupun nama tersanitasi tanpa tanda baca seperti `GlbSet.tsx:shouldHideGlbNode`) dan batas wilayah opsional.
 * Browser-safe (tanpa `node:fs`); untuk membaca file di Node/tes, gunakan `loadSetBoxes` dari `engine/sets/boxesNode.ts`.
 */
export function filterSetBoxes(
  boxes: readonly NamedBox[],
  opts?: {
    hideNames?: readonly string[];
    minX?: number;
    maxX?: number;
    minY?: number;
    maxY?: number;
    minZ?: number;
    maxZ?: number;
  },
): NamedBox[] {
  return boxes.filter((b) => {
    if (matchesHideName(b.name, opts?.hideNames)) return false;
    if (opts?.minX !== undefined && b.max[0] <= opts.minX) return false;
    if (opts?.maxX !== undefined && b.min[0] >= opts.maxX) return false;
    if (opts?.minY !== undefined && b.max[1] <= opts.minY) return false;
    if (opts?.maxY !== undefined && b.min[1] >= opts.maxY) return false;
    if (opts?.minZ !== undefined && b.max[2] <= opts.minZ) return false;
    if (opts?.maxZ !== undefined && b.min[2] >= opts.maxZ) return false;
    return true;
  });
}

/** Gabungkan beberapa box bernama identik menjadi satu AABB menyeluruh. */
export function findSetBox(boxes: readonly NamedBox[], name: string): NamedBox | undefined {
  const hits = boxes.filter((b) => b.name === name);
  if (hits.length === 0) return undefined;
  return hits.reduce((a, b) => ({
    name,
    min: [Math.min(a.min[0], b.min[0]), Math.min(a.min[1], b.min[1]), Math.min(a.min[2], b.min[2])],
    max: [Math.max(a.max[0], b.max[0]), Math.max(a.max[1], b.max[1]), Math.max(a.max[2], b.max[2])],
    // Gabungan padat bila salah satu bagian padat; tanda `false` tidak boleh hilang (lihat `normalizeSetBoxes`).
    ...(a.transparent === undefined && b.transparent === undefined ? {} : { transparent: a.transparent === true && b.transparent === true }),
  }));
}
