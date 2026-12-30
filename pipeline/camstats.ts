// Camera rhythm analyzer: npm run camstats -- <slug> [<slug> ...] [--json] [--csv]
// Measures productions/<slug>/shots.ts CAMS against references/reports/motion.md (see engine/core/camstats.ts).
// No render: reads camera data only. --csv writes the per-frame speed curve to out/<slug>/camstats.csv.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { analyzeCamera, compareCameraToReference, type CamKey, type CameraStats, type Shot } from '../engine';
// @ts-expect-error pipeline/slug.mjs memang JavaScript tanpa deklarasi tipe (validator slug bersama)
import { validateSlug } from './slug.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const slugs = argv.filter((a) => !a.startsWith('--'));
const asJson = argv.includes('--json');
const asCsv = argv.includes('--csv');

if (slugs.length === 0) {
  console.error('Usage: npm run camstats -- <slug> [<slug> ...] [--json] [--csv]');
  process.exit(1);
}
for (const slug of slugs) {
  const slugErr = validateSlug(slug) as string | null;
  if (slugErr) {
    console.error(`[camstats] ${slugErr}`);
    process.exit(1);
  }
}

type ShotsModule = { CAMS?: CamKey[]; SHOTS?: Shot[]; FPS?: number; TOTAL_FRAMES?: number; TOTAL?: number };

const fmt = (v: number | null, unit: string) => (v === null ? '—' : `${Number.isInteger(v) ? v : v.toFixed(2)}${unit ? ' ' + unit : ''}`);
const MARK = { in: 'OK  ', low: 'LOW ', high: 'HIGH', info: 'info' } as const;

const results: Record<string, Omit<CameraStats, 'samples'>> = {};
let failed = false;

for (const slug of slugs) {
  // `starter` = ID komposisi untuk folder `_starter`.
  const dir = existsSync(path.join(ROOT, 'productions', slug)) ? slug : `_${slug}`;
  const file = path.join(ROOT, 'productions', dir, 'shots.ts');
  let mod: ShotsModule;
  try {
    mod = (await import(pathToFileURL(file).href)) as ShotsModule;
  } catch (err) {
    console.error(`[camstats] ${slug}: cannot load ${path.relative(ROOT, file)} (${(err as Error).message.split('\n')[0]})`);
    failed = true;
    continue;
  }
  if (!mod.CAMS || mod.CAMS.length === 0) {
    console.error(`[camstats] ${slug}: shots.ts exports no CAMS`);
    failed = true;
    continue;
  }
  const fps = mod.FPS ?? 30;
  const total = mod.TOTAL_FRAMES ?? mod.TOTAL ?? mod.SHOTS?.[mod.SHOTS.length - 1]?.to;
  if (!total) {
    console.error(`[camstats] ${slug}: cannot find TOTAL_FRAMES / TOTAL / SHOTS`);
    failed = true;
    continue;
  }

  const stats = analyzeCamera(mod.CAMS, total, fps);
  const { samples, ...summary } = stats;
  results[slug] = summary;

  if (asCsv) {
    const dir = path.join(ROOT, 'out', slug);
    mkdirSync(dir, { recursive: true });
    const csv = ['frame,speed_px_f,translation_px_f,zoom_pct_f']
      .concat(samples.map((s) => `${s.frame},${s.speed ?? ''},${s.translation ?? ''},${s.zoomPct ?? ''}`))
      .join('\n');
    writeFileSync(path.join(dir, 'camstats.csv'), csv);
  }
  if (asJson) continue;

  console.log(`\n${slug} — ${total} f @ ${fps} fps (${(total / fps).toFixed(1)} s), ${stats.analysedFrames} frame pairs, ${stats.maskedFrames} masked at cuts`);
  console.log('  verdict  metric                                  ours           reference (median, band)');
  for (const row of compareCameraToReference(stats)) {
    const band = row.band ? `${row.band[0]}–${row.band[1]}` : 'no range';
    console.log(`  ${MARK[row.verdict]}     ${row.label.padEnd(38)}  ${fmt(row.ours, row.unit).padEnd(13)}  ${row.refMedian} (${band})`);
  }
  console.log(`  info     moves / median length              ${stats.moves} / ${fmt(stats.medianMoveFrames, 'f')}`);
  console.log(`  info     longest dead-still hold            ${stats.longestHoldFrames} f (G3: no frozen frame > 12 f unless acting carries it)`);
}

if (asJson) console.log(JSON.stringify(results, null, 2));
if (failed) process.exit(1);
