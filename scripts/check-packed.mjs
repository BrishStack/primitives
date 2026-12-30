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
  const ofAngular = ['core', 'common', 'compiler', 'platform-browser', 'platform-server'];
  theirs.push('@sveltejs/vite-plugin-svelte', 'rxjs', ...ofAngular.map((each) => `@angular/${each}`));
  execFileSync(
    'npm',
    [
      ...['install', '--no-audit', '--no-fund', join(temp, tarball), ...peers],
      ...theirs.map((each) => `${each}@${devDependencies[each]}`),
    ],
    { cwd: app, stdio: 'pipe' },
  );

  for (const key of Object.keys(exports)) {
    // The app compiles those of Svelte and Angular, below.
    if (['./package.json', './svelte', './angular'].includes(key)) continue;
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
  const built = spawnSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build'], { cwd: app, encoding: 'utf8' });
  report('/svelte builds, without a warning', built.status === 0 && !built.stderr, built.stderr + built.stdout);
  run('/svelte', `await import('./out/app.js')`);

  writeFileSync(
    join(app, 'page.ts'),
    `import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { Dialog, Separator } from '${name}/angular';
@Component({
  selector: 'app-root',
  imports: [Dialog, Separator],
  template: '<ng-container bsDialog [(open)]="open"><p *bsDialogContent></p></ng-container><div bsSeparator></div>',
})
class App { open = signal(false); }
console.log(await renderApplication(
  (context) => bootstrapApplication(App, { providers: [provideServerRendering()] }, context),
  { document: '<app-root></app-root>', url: '/' },
));`,
  );
  writeFileSync(
    join(app, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: { target: 'es2024', module: 'esnext', moduleResolution: 'bundler', strict: true, types: [] },
      angularCompilerOptions: { strictTemplates: true },
      files: ['page.ts'],
    }),
  );
  const ngc = join(root, 'tools/angular/node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js');
  const { status, stdout, stderr } = spawnSync(process.execPath, [ngc, '-p', '.'], { cwd: app, encoding: 'utf8' });
  report('/angular has right types for a template', status === 0, stderr + stdout);
  // The app's own build links what is in our package. Here its compiler does that as it runs.
  run('/angular', `import '@angular/compiler';\nawait import('./page.js');`);
} finally {
  rmSync(temp, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error(`\n${failures.join('\n\n')}`);
  process.exit(1);
}
