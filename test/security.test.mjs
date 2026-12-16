// SPDX-License-Identifier: MIT
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const jsFiles = ['background.js', 'content.js', 'home.js', 'toggle.js'];
const read = (file) => readFileSync(path.join(root, file), 'utf8');

test('no dangerous DOM or code execution APIs in extension code', () => {
  for (const file of jsFiles) {
    const src = read(file);
    for (const banned of [
      /\beval\s*\(/,
      /new\s+Function\s*\(/,
      /innerHTML/,
      /outerHTML/,
      /insertAdjacentHTML/,
      /document\.write\s*\(/,
      /javascript:/i,
    ]) {
      assert.doesNotMatch(src, banned, `${file} ${banned}`);
    }
  }
  for (const file of ['home.html']) {
    assert.doesNotMatch(read(file), /innerHTML|document\.write\s*\(|javascript:/i, file);
  }
});

test('network-capable code talks only to the local voice server', () => {
  const allowed = [
    'http://127.0.0.1:8765/',
    'http://localhost:8765/',
    'http://www.w3.org/2000/svg',
  ];
  for (const file of jsFiles) {
    const src = read(file);
    for (const banned of [/XMLHttpRequest/, /WebSocket/, /EventSource/, /importScripts\s*\(/, /navigator\.sendBeacon/]) {
      assert.doesNotMatch(src, banned, `${file} ${banned}`);
    }
    for (const match of src.matchAll(/https?:\/\/[^\s"'`<>)\]]+/g)) {
      assert.ok(allowed.some((prefix) => match[0].startsWith(prefix)), `${file}: ${match[0]}`);
    }
  }
  assert.doesNotMatch(read('content.js'), /\bfetch\s*\(/, 'the content script must not fetch');
});

test('no credentials or private keys are committed', () => {
  const extensions = /\.(js|mjs|json|md|html|yml|yaml|txt)$/i;
  const skip = new Set(['.git', 'node_modules', 'dist']);
  const patterns = [
    new RegExp('ghp' + '_[A-Za-z0-9]{36}'),
    new RegExp('github' + '_pat_[A-Za-z0-9_]+'),
    new RegExp('-----BEGIN ' + '(?:RSA |EC |OPENSSH )?PRIVATE KEY-----'),
  ];
  const files = [];
  (function walk(dir) {
    for (const name of readdirSync(dir)) {
      if (skip.has(name)) continue;
      const full = path.join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (extensions.test(name)) files.push(full);
    }
  })(root);
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    for (const pattern of patterns) {
      assert.doesNotMatch(text, pattern, path.relative(root, file));
    }
  }
});
