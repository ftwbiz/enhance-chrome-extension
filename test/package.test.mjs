// SPDX-License-Identifier: MIT
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const json = (file) => JSON.parse(read(file));

test('package metadata matches the extension manifest', () => {
  const pkg = json('package.json');
  const manifest = json('manifest.json');
  assert.equal(pkg.version, manifest.version);
  assert.equal(pkg.private, true);
  assert.equal(pkg.license, 'MIT');
  assert.equal(pkg.engines.node, '>=20');
  for (const file of ['LICENSE', 'PRIVACY.md', 'README.md', 'SECURITY.md', 'CHANGELOG.md']) {
    assert.ok(existsSync(path.join(root, file)), `${file} exists`);
  }
  assert.match(read('LICENSE'), /^MIT License/);
});

test('store package has manifest at the root and ships only extension files', () => {
  execFileSync(process.execPath, ['scripts/package.mjs'], { cwd: root, stdio: 'pipe' });
  const manifest = json('manifest.json');
  const zip = path.join(root, 'dist', `enhance-chrome-v${manifest.version}.zip`);
  assert.ok(existsSync(zip), 'zip exists');
  const entries = execFileSync('unzip', ['-Z1', zip], { encoding: 'utf8' })
    .trim()
    .split('\n')
    .filter(Boolean);
  for (const file of [
    'manifest.json',
    'background.js',
    'content.js',
    'home.html',
    'home.js',
    'icon.png',
    'icon16.png',
    'icon128.png',
    'LICENSE',
  ]) {
    assert.ok(entries.includes(file), `${file} in zip`);
  }
  for (const devOnly of ['package.json', 'README.md', '.github/', 'docs/', 'scripts/', 'test/']) {
    assert.ok(!entries.some((entry) => entry === devOnly || entry.startsWith(devOnly)), `${devOnly} excluded`);
  }
});
