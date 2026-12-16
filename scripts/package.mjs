#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// Builds the Chrome Web Store upload zip with manifest.json at its root.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(path.join(root, 'manifest.json'), 'utf8'));
const files = [
  'manifest.json',
  'background.js',
  'content.js',
  'toggle.js',
  'home.html',
  'home.js',
  'icon.png',
  'icon16.png',
  'icon32.png',
  'icon48.png',
  'icon128.png',
  'LICENSE',
  'PRIVACY.md',
];

for (const file of files) {
  if (!existsSync(path.join(root, file))) {
    console.error(`Missing extension file: ${file}`);
    process.exit(1);
  }
}

const dist = path.join(root, 'dist');
const stage = path.join(dist, 'pkg');
rmSync(stage, { recursive: true, force: true });
mkdirSync(stage, { recursive: true });
for (const file of files) {
  copyFileSync(path.join(root, file), path.join(stage, file));
}

const output = path.join(dist, `enhance-chrome-v${manifest.version}.zip`);
rmSync(output, { force: true });
execFileSync('zip', ['-qrX', output, '.'], { cwd: stage });
rmSync(stage, { recursive: true, force: true });
console.log(`Built ${path.relative(root, output)} for Enhance ${manifest.version}.`);
