import vue from '@vitejs/plugin-vue';
import { playwright } from '@vitest/browser-playwright';
import { fileURLToPath } from 'node:url';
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
    find: /^@brishstack\/primitives\/(core|react|vue)$/,
    replacement: fileURLToPath(new URL('src/$1/index.ts', import.meta.url)),
  },
  { find: /^vue$/, replacement: 'vue/dist/vue.esm-bundler.js' },
);

// Tests of another library have it in their name, and its own JSX.
const compile = brishstack();
const ours = {
  ...compile,
  transform: ((code, id, options) =>
    /[./]react\.tsx$/.test(id) ? null : compile.transform(code, id, options)) as typeof compile.transform,
};

// Three projects:
//   node     logic with no DOM (test/**/*.test.ts);
//   dom      components under happy-dom (test/**/*.test.tsx, and *.dom.test.ts);
//   browser  test/browser/, in real Chromium, Firefox and WebKit, with real keyboard and pointer input.
// `npm test` and `npm run coverage` run node and dom; `npm run test:browser` runs browser
// (once: `npx playwright install chromium firefox webkit`).
export default defineConfig({
  // Compiles the JSX of the test files with the compiler's own plugin.
  plugins: [ours, vue()],
  resolve: { alias },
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
