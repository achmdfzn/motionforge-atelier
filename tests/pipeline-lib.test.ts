import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';
import { PRODUCTIONS } from '../productions/registry';
// @ts-expect-error pipeline/*.mjs memang JavaScript tanpa deklarasi tipe
import { DEFAULT_TIMEOUT_MS, isOwnBundleDir, parseArgs, parseTimeout, productionIds } from '../pipeline/lib.mjs';

test('isOwnBundleDir hanya mengizinkan bundle Remotion langsung di bawah folder temp studio', () => {
  const root = path.resolve('tmp-root');
  assert.equal(isOwnBundleDir(path.join(root, 'remotion-webpack-bundle-abc123'), root), true);
  assert.equal(isOwnBundleDir(root, root), false);
  assert.equal(isOwnBundleDir(path.join(root, 'proyek-lain'), root), false);
  assert.equal(isOwnBundleDir(path.join(root, 'remotion-webpack-bundle-abc123', 'public'), root), false);
  assert.equal(isOwnBundleDir(path.join(root, '..', 'remotion-webpack-bundle-abc123'), root), false);
  assert.equal(isOwnBundleDir(path.resolve('public'), root), false);
});

test('parseTimeout: default 120 dtk untuk still, preview, dan render; flag CLI menang', () => {
  assert.equal(parseTimeout(undefined), DEFAULT_TIMEOUT_MS);
  assert.equal(DEFAULT_TIMEOUT_MS, 120000);
  assert.equal(parseTimeout(parseArgs(['starter', '--timeout', '45000']).timeout), 45000);
});

test('productionIds memuat setiap ID registry, jadi forge:new menolak slug yang sudah dipakai', () => {
  const ids = productionIds() as Set<string>;
  for (const p of PRODUCTIONS) assert.ok(ids.has(p.meta.id), `${p.meta.id} tidak terbaca`);
});

test('vo.mjs menjalankan Python tanpa menulis __pycache__', () => {
  const src = readFileSync('pipeline/vo.mjs', 'utf8');
  assert.equal(src.match(/spawnSync\(VENV_PY, \['-B'/g)?.length, src.match(/spawnSync\(/g)?.length);
  assert.ok(src.includes("PYTHONDONTWRITEBYTECODE: '1'"));
});
