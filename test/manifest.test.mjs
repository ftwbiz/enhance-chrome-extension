// SPDX-License-Identifier: MIT
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const json = (file) => JSON.parse(readFileSync(path.join(root, file), 'utf8'));
const manifest = json('manifest.json');
const pkg = json('package.json');

test('manifest is Manifest V3 with least-privilege permissions', () => {
  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.name, 'Enhance');
  assert.equal(manifest.version, pkg.version);
  assert.deepEqual([...manifest.permissions].sort(), ['activeTab', 'contextMenus', 'scripting', 'storage']);
  assert.deepEqual([...manifest.host_permissions].sort(), ['http://127.0.0.1/*', 'http://localhost/*']);
  assert.equal(manifest.content_scripts.length, 1);
  assert.deepEqual(manifest.content_scripts[0].matches, ['https://x.com/*', 'https://twitter.com/*']);
  assert.deepEqual(manifest.content_scripts[0].js, ['content.js']);
  assert.equal(manifest.background.service_worker, 'background.js');
  assert.equal(manifest.options_ui.page, 'home.html');
  assert.equal(manifest.action.default_title, 'Toggle Enhance');
  assert.equal(manifest.commands['toggle-loupe'].suggested_key.default, 'Alt+Shift+L');
  assert.equal(manifest.web_accessible_resources, undefined);
  assert.equal(manifest.externally_connectable, undefined);
  assert.equal(manifest.key, undefined);
});

test('extension pages use a strict script CSP', () => {
  assert.equal(manifest.content_security_policy.extension_pages, "script-src 'self'; object-src 'self'");
});

test('icons exist at the declared sizes', () => {
  const icons = manifest.action.default_icon;
  const expected = {
    'icon16.png': 16,
    'icon32.png': 32,
    'icon48.png': 48,
    'icon128.png': 128,
  };
  for (const [file, size] of Object.entries(expected)) {
    assert.equal(icons[size], file);
    if (size !== 32) assert.equal(manifest.icons[size], file);
    const bytes = readFileSync(path.join(root, file));
    assert.equal(bytes.readUInt32BE(16), size, `${file} width`);
    assert.equal(bytes.readUInt32BE(20), size, `${file} height`);
  }
});

test('manifest and options page only reference local files', () => {
  for (const file of ['background.js', 'content.js', 'home.html', 'home.js', 'icon.png', 'icon128.png']) {
    assert.ok(existsSync(path.join(root, file)), `${file} exists`);
  }
  const html = readFileSync(path.join(root, 'home.html'), 'utf8');
  const scripts = [...html.matchAll(/<script\b[^>]*>/gi)].map((m) => m[0]);
  assert.equal(scripts.length, 1);
  assert.match(scripts[0], /src="home\.js"/);
  assert.doesNotMatch(html, /\son[a-z]+\s*=/i);
  assert.doesNotMatch(html, /javascript:/i);
});
