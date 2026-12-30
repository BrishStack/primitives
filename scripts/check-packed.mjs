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
const { name, exports, devDependencies } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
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
  const theirs = 'react react-dom preact preact-render-to-string solid-js @solidjs/web svelte vue vite'.split(' ');
  theirs.push('@sveltejs/vite-plugin-svelte');
  execFileSync(
    'npm',
    [
      ...['install', '--no-audit', '--no-fund', join(temp, tarball), ...peers],
      ...theirs.map((each) => `${each}@${devDependencies[each]}`),
    ],
    { cwd: app, stdio: 'pipe' },
  );

  for (const key of Object.keys(exports)) {
    // Svelte's files are compiled by the app, below.
    if (key === './package.json' || key === './svelte') continue;
    const entry = `${name}${key.slice(1)}`;
    const { status, stderr } = spawnSync(process.execPath, ['--input-type=module', '-e', `await import('${entry}');`], {
      cwd: app,
      encoding: 'utf8',
    });
    report(`${entry} resolves`, status === 0, stderr);
  }

  // What a server draws with each library, in Node.
  const run = (library, source) => {
    const { stdout, stderr } = spawnSync(process.execPath, ['--input-type=module', '-e', source], {
      cwd: app,
      encoding: 'utf8',
    });
    report(`${library} draws on a server`, stdout.includes('role="separator"') && !stderr, stderr || stdout);
  };
  for (const [library, source] of Object.entries({
    react: `import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
console.log(renderToString(createElement(Separator)));`,
    preact: `import { createElement } from 'preact/compat';
import { renderToString } from 'preact-render-to-string';
console.log(renderToString(createElement(Separator, null)));`,
    vue: `import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
console.log(await renderToString(createSSRApp({ render: () => h(Separator) })));`,
    solid: `import { createComponent } from 'solid-js';
import { renderToString } from '@solidjs/web';
console.log(renderToString(() => createComponent(Separator, {})));`,
  }))
    run(`/${library}`, `import { Separator } from '${name}/${library}';\n${source}`);
  writeFileSync(join(app, 'App.svelte'), `<script>import { Separator } from '${name}/svelte';</script><Separator />`);
  writeFileSync(
    join(app, 'app.js'),
    `import { render } from 'svelte/server';
import App from './App.svelte';
console.log((await render(App)).body);`,
  );
  writeFileSync(
    join(app, 'vite.config.js'),
    `import { svelte } from '@sveltejs/vite-plugin-svelte';
export default { plugins: [svelte()], logLevel: 'warn', build: { ssr: 'app.js', outDir: 'out' } };`,
  );
  const built = spawnSync('npx', ['vite', 'build'], { cwd: app, encoding: 'utf8' });
  report('/svelte builds, without a warning', built.status === 0 && !built.stderr, built.stderr + built.stdout);
  run('/svelte', `await import('./out/app.js')`);
} finally {
  rmSync(temp, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error(`\n${failures.join('\n\n')}`);
  process.exit(1);
}
