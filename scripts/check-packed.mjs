#!/usr/bin/env node
// Installs the packed package into an empty project, beside the sibling `js` packages it needs as
// peers, and checks what a user gets.
//
//   npm run build && npm run check:packed
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const js = join(root, '../js/packages');
const { name, exports } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const temp = mkdtempSync(join(tmpdir(), 'brishstack-primitives-packed-'));
const app = join(temp, 'app');
const failures = [];

function report(label, passed, detail = '') {
  console.log(`${passed ? 'PASS' : 'FAIL'}  ${label}`);
  if (!passed) failures.push(`${label}\n${detail}`);
}

try {
  mkdirSync(app);
  execFileSync('npm', ['pack', '--pack-destination', temp], { cwd: root, stdio: 'pipe' });
  const tarball = readdirSync(temp).find((file) => file.endsWith('.tgz'));
  writeFileSync(join(app, 'package.json'), JSON.stringify({ name: 'app', private: true, type: 'module' }));
  const peers = ['signals', 'core', 'web'].map((folder) => join(js, folder));
  execFileSync(
    'npm',
    ['install', '--no-audit', '--no-fund', join(temp, tarball), ...peers, 'react@19', 'react-dom@19', 'vue@3'],
    {
      cwd: app,
      stdio: 'pipe',
    },
  );

  for (const key of Object.keys(exports)) {
    if (key === './package.json') continue;
    const entry = `${name}${key.slice(1)}`;
    const { status, stderr } = spawnSync(process.execPath, ['--input-type=module', '-e', `await import('${entry}');`], {
      cwd: app,
      encoding: 'utf8',
    });
    report(`${entry} resolves`, status === 0, stderr);
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error(`\n${failures.join('\n\n')}`);
  process.exit(1);
}
