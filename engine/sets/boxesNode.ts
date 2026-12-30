import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { NamedBox } from '../core/spatial';
import type { SetPresetId } from './index';
import { normalizeSetBoxes, type SetBoxesManifest } from './boxes';
import { withKampungDressing } from './kampungDressing';

/**
 * Loader bersama sidecar `public/sets/<setId>.boxes.json` untuk skrip Node & tes spasial Fase 3.5.
 * Menggantikan duplikasi parser biner GLB di berbagai file tes.
 * Untuk `kampung`, hasilnya sudah memuat dressing runtime `KG_Polish_*` & geseran node (`{ dressing: false }` = GLB mentah).
 */
export function loadSetBoxes(setId: SetPresetId | 'kost_labirin', rootDir = process.cwd(), opts: { dressing?: boolean } = {}): NamedBox[] {
  const manifestPath = join(rootDir, 'public', 'sets', `${setId}.boxes.json`);
  const parsed = JSON.parse(readFileSync(manifestPath, 'utf8')) as SetBoxesManifest;
  const boxes = setId === 'kampung' && opts.dressing !== false ? withKampungDressing(parsed.boxes) : parsed.boxes;
  return normalizeSetBoxes(boxes);
}
