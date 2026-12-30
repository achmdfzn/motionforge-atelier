import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
// @ts-expect-error pipeline/*.mjs memang JavaScript tanpa deklarasi tipe
import * as lib from '../pipeline/lib.mjs';
// @ts-expect-error pipeline/slug.mjs memang JavaScript tanpa deklarasi tipe
import * as slug from '../pipeline/slug.mjs';

const { validateSlug, checkNewSlug } = slug as {
  validateSlug: (s: unknown) => string | null;
  checkNewSlug: (s: unknown, dir: string) => string | null;
};
const L = lib as {
  productionIds: () => Set<string>;
  checkScale: (n: number) => string | null;
  planMux: (o: { videoSec: number; audioSec: number; allowTrim?: boolean }) => { error: string | null; warnings: string[] };
  tempPathFor: (t: string) => string;
  writeAtomically: (target: string, produce: (tmp: string) => Promise<void>) => Promise<void>;
  probeDuration: (file: string) => number | null;
  outDir: (slug: string) => string;
};

const hasFfmpeg = spawnSync('ffmpeg', ['-version']).status === 0 && spawnSync('ffprobe', ['-version']).status === 0;

function tmpDir(): string {
  return mkdtempSync(path.join(tmpdir(), 'pipeline-fixes-'));
}

test('validateSlug menerima setiap ID komposisi & thumb di registry, dan menolak jalur/huruf besar', () => {
  for (const id of L.productionIds()) {
    assert.equal(validateSlug(id), null, `ID ${id} harus valid`);
  }
  assert.equal(validateSlug('starter'), null);
  for (const bad of ['../x', 'a/b', 'a\\b', 'Foo', '-x', 'x-', 'x..y', '', 'x\n', undefined]) {
    assert.notEqual(validateSlug(bad), null, `harus ditolak: ${JSON.stringify(bad)}`);
  }
});

test('checkNewSlug menolak nama cadangan dan nama yang bentrok dengan productions/<slug>.ts', () => {
  const dir = tmpDir();
  try {
    writeFileSync(path.join(dir, 'registry.ts'), '// stub');
    writeFileSync(path.join(dir, 'zeta.ts'), '// stub');
    assert.notEqual(checkNewSlug('registry', dir), null);
    assert.notEqual(checkNewSlug('starter', dir), null);
    assert.notEqual(checkNewSlug('zeta', dir), null);
    assert.equal(checkNewSlug('jembatan-roboh', dir), null);
    assert.notEqual(checkNewSlug('../escape', dir), null);
    // Berkas registry sungguhan tidak tersentuh oleh pemeriksaan ini.
    assert.equal(readFileSync(path.join(dir, 'registry.ts'), 'utf8'), '// stub');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('checkScale membatasi --scale ke 2 dan menyebut R3F di pesan error', () => {
  assert.equal(L.checkScale(2), null);
  assert.equal(L.checkScale(1.3333), null);
  const err = L.checkScale(2.5);
  assert.ok(err && err.includes('R3F') && err.includes('2'), String(err));
});

test('planMux: audio lebih panjang dari video gagal kecuali --allow-trim; audio pendek hanya diperingatkan', () => {
  const trimmed = L.planMux({ videoSec: 2, audioSec: 3.5 });
  assert.ok(trimmed.error && trimmed.error.includes('allow-trim'));
  const allowed = L.planMux({ videoSec: 2, audioSec: 3.5, allowTrim: true });
  assert.equal(allowed.error, null);
  assert.equal(allowed.warnings.length, 1);
  assert.equal(L.planMux({ videoSec: 2, audioSec: 2.05 }).error, null);
  assert.equal(L.planMux({ videoSec: 2, audioSec: 2.05 }).warnings.length, 0);
  const short = L.planMux({ videoSec: 2, audioSec: 1 });
  assert.equal(short.error, null);
  assert.equal(short.warnings.length, 1);
});

test('tempPathFor menjaga folder dan ekstensi target agar muxer ffmpeg tetap terdeteksi', () => {
  const target = path.join('C:', 'repo', 'out', 'slug', 'slug_final.mp4');
  const tmp = L.tempPathFor(target);
  assert.equal(path.dirname(tmp), path.dirname(target));
  assert.equal(path.extname(tmp), '.mp4');
  assert.notEqual(tmp, target);
});

test('writeAtomically: kegagalan di tengah jalan tidak merusak target lama dan tidak meninggalkan berkas sementara', async () => {
  const dir = tmpDir();
  try {
    const target = path.join(dir, 'final.mp4');
    writeFileSync(target, 'GOOD');
    await assert.rejects(
      L.writeAtomically(target, async (tmp: string) => {
        writeFileSync(tmp, 'PARTIAL');
        throw new Error('boom');
      }),
      /boom/,
    );
    assert.equal(readFileSync(target, 'utf8'), 'GOOD');
    assert.deepEqual(readdirSync(dir).filter((f) => f.includes('.tmp-')), []);

    await L.writeAtomically(target, async (tmp: string) => writeFileSync(tmp, 'NEW'));
    assert.equal(readFileSync(target, 'utf8'), 'NEW');
    assert.deepEqual(readdirSync(dir).filter((f) => f.includes('.tmp-')), []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('outDir menolak slug yang keluar dari out/', () => {
  assert.throws(() => L.outDir('../escape'), /./);
});

test('probeDuration + planMux pada fixture ffmpeg sintetis: video 2 dtk vs audio 3,5 dtk gagal tanpa --allow-trim', { skip: !hasFfmpeg && 'ffmpeg/ffprobe tidak tersedia' }, () => {
  const dir = tmpDir();
  try {
    const video = path.join(dir, 'video_silent.mp4');
    const audio = path.join(dir, 'mix.wav');
    const mk = (args: string[]) => {
      const r = spawnSync('ffmpeg', ['-loglevel', 'error', '-y', ...args]);
      assert.equal(r.status, 0, String(r.stderr));
    };
    mk(['-f', 'lavfi', '-i', 'testsrc=size=160x288:rate=30:duration=2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', video]);
    mk(['-f', 'lavfi', '-i', 'sine=frequency=440:duration=3.5', '-ar', '48000', '-ac', '1', audio]);
    const videoSec = L.probeDuration(video);
    const audioSec = L.probeDuration(audio);
    assert.ok(videoSec !== null && Math.abs(videoSec - 2) < 0.1, `video ${videoSec}`);
    assert.ok(audioSec !== null && Math.abs(audioSec - 3.5) < 0.01, `audio ${audioSec}`);
    assert.notEqual(L.planMux({ videoSec: videoSec!, audioSec: audioSec! }).error, null);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
