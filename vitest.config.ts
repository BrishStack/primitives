import solid from '@solidjs/vite-plugin';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import vue from '@vitejs/plugin-vue';
import { playwright } from '@vitest/browser-playwright';
import { build, type Plugin as EsbuildPlugin } from 'esbuild';
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import type { Plugin } from 'vite';
import { compile as compileSvelte } from 'svelte/compiler';
import { defineConfig } from 'vitest/config';
import brishstack from '../js/packages/compiler/src/vite.ts';

// BrishStack's own packages come from the sibling `../js` checkout until they are on npm. Tests run
// against their sources, so `js` needs `npm ci` but no build. Exact matches: a plain string alias
// would also catch the subpaths.
const source = (path: string) => fileURLToPath(new URL(`../js/packages/${path}`, import.meta.url));
const alias = Object.entries({
  '@brishstack/signals': 'signals/src/index.ts',
  // Tests run with the development warnings on.
  '@brishstack/signals/internal': 'signals/src/internal.dev.ts',
  '@brishstack/js': 'core/src/index.ts',
  '@brishstack/js/internal': 'core/src/internal.ts',
  '@brishstack/js/async': 'core/src/async/index.ts',
  '@brishstack/js/jsx-runtime': 'core/src/jsx-runtime.ts',
  '@brishstack/js/jsx-dev-runtime': 'core/src/jsx-dev-runtime.ts',
  '@brishstack/web': 'web/src/index.ts',
  '@brishstack/web/html': 'web/src/html/index.ts',
  '@brishstack/web/server': 'web/src/server/index.ts',
  '@brishstack/web/hydrate': 'web/src/hydrate.ts',
}).map(([name, path]) => ({ find: new RegExp(`^${name}$`), replacement: source(path) }));
// With its compiler, for the templates in the tests.
alias.push(
  {
    find: /^@brishstack\/primitives\/core$/,
    replacement: fileURLToPath(new URL('src/core/index.ts', import.meta.url)),
  },
  {
    find: /^@brishstack\/primitives\/(react|preact|vue|solid|svelte|angular)$/,
    replacement: fileURLToPath(new URL('src/libraries/$1/index.ts', import.meta.url)),
  },
  { find: /^vue$/, replacement: 'vue/dist/vue.esm-bundler.js' },
);

const SOLID = /[./]solid\.tsx$/;
// Tests of another library have it in their name, and its own JSX.
const compile = brishstack();
const ours = {
  ...compile,
  transform: ((code, id, options) =>
    /[./]p?react\.tsx$/.test(id) || SOLID.test(id)
      ? null
      : compile.transform(code, id, options)) as typeof compile.transform,
};

const OF_ANGULAR = /\/primitives\/((?:src\/libraries\/angular\/[\w-]+|docs\/libraries\/(?:first\/)?angular)\.ts)$/;
let made: Promise<unknown> | undefined;
/** The adapter for Angular as its own compiler makes it: nothing else knows its `input()`. */
const readAngular = async (path: string) => {
  made ??= promisify(execFile)('node', ['scripts/ngc.mjs'], { cwd: fileURLToPath(new URL('.', import.meta.url)) });
  await made;
  const [, own = ''] = OF_ANGULAR.exec(path) ?? [];
  const out = new URL(`tools/angular/out/${own.replace(/ts$/, 'js')}`, import.meta.url);
  return Promise.all([readFile(out, 'utf8'), readFile(`${fileURLToPath(out)}.map`, 'utf8')]);
};
const angular: Plugin = {
  name: 'angular',
  enforce: 'pre',
  async load(id) {
    if (!OF_ANGULAR.test(id)) return;
    const [code, map] = await readAngular(id);
    return { code: code.replace(/\n\/\/# sourceMappingURL.*/, ''), map: { ...JSON.parse(map), sources: [id] } };
  },
};

const compiled: EsbuildPlugin = {
  name: 'svelte, angular',
  setup(build) {
    // Only for requests of a server, and only Node can read it.
    build.onLoad({ filter: /\/xhr2\// }, () => ({ contents: '' }));
    build.onLoad({ filter: OF_ANGULAR }, async ({ path }) => ({ contents: (await readAngular(path))[0] }));
    build.onLoad({ filter: /\.svelte$/ }, async ({ path: filename }) => {
      const { js } = compileSvelte(await readFile(filename, 'utf8'), { filename, generate: 'server' });
      return { contents: js.code };
    });
  },
};

/** `server:solid`: the test's `server.solid.ts` as one file, made as for a server. A browser gets the other half. */
const server: Plugin = {
  name: 'server',
  enforce: 'pre',
  resolveId: (id) => (id.startsWith('server:') ? `\0${id}` : undefined),
  async load(id) {
    if (!id.startsWith('\0server:')) return;
    const { outputFiles } = await build({
      entryPoints: [fileURLToPath(new URL(`test/libraries/server.${id.slice(8)}.ts`, import.meta.url))],
      bundle: true,
      write: false,
      format: 'esm',
      platform: 'neutral',
      plugins: [compiled],
      conditions: ['worker'],
      mainFields: ['module', 'main'],
      alias: {
        '@brishstack/signals/internal': source('signals/src/internal.dev.ts'),
        '@brishstack/signals': source('signals/src/index.ts'),
      },
    });
    return outputFiles[0]!.text;
  },
};

// Three projects:
//   node     logic with no DOM (test/**/*.test.ts);
//   dom      components under happy-dom (test/**/*.test.tsx, and *.dom.test.ts);
//   browser  test/browser/, in real Chromium, Firefox and WebKit, with real keyboard and pointer input.
// `npm test` and `npm run coverage` run node and dom; `npm run test:browser` runs browser
// (once: `npx playwright install chromium firefox webkit`).
export default defineConfig({
  // Compiles the JSX of the test files with the compiler's own plugin.
  plugins: [
    server,
    angular,
    ours,
    solid({ include: SOLID, ssr: true, solid: { hydratable: true } }),
    svelte({ configFile: false }),
    vue(),
  ],
  resolve: { alias },
  // Found one after the other while tests run, there would be two copies of Preact.
  optimizeDeps: {
    include: [
      'preact',
      'preact/compat',
      'preact/compat/client',
      'preact/jsx-dev-runtime',
      'preact-render-to-string',
      '@angular/compiler',
      '@angular/core',
      '@angular/common',
      '@angular/platform-browser',
    ],
  },
  // Vue asks for these.
  define: {
    __VUE_OPTIONS_API__: 'true',
    __VUE_PROD_DEVTOOLS__: 'false',
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
  },
  test: {
    coverage: {
      provider: 'v8',
      include: ['src/**'],
      reporter: ['text', 'html', 'lcov'],
      reportsDirectory: 'coverage',
      // Counted over the node, happy-dom and Chromium runs, since much behaviour only a real browser can show.
      // Raised as the code grows: a change that drops coverage fails `npm run coverage`.
      thresholds: { statements: 95, branches: 90, functions: 95, lines: 95 },
    },
    projects: [
      {
        extends: true,
        test: {
          name: 'node',
          include: ['test/**/*.test.ts'],
          exclude: ['test/browser/**', 'test/**/*.dom.test.ts'],
          environment: 'node',
        },
      },
      {
        extends: true,
        test: {
          name: 'dom',
          include: ['test/**/*.test.tsx', 'test/**/*.dom.test.ts'],
          exclude: ['test/browser/**'],
          environment: 'happy-dom',
        },
      },
      {
        extends: true,
        test: {
          name: 'browser',
          include: ['test/browser/**/*.test.{ts,tsx}'],
          testTimeout: 30_000,
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }, { browser: 'firefox' }, { browser: 'webkit' }],
          },
        },
      },
    ],
  },
});
