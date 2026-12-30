// Writes the adapter for Preact, its tests and its guide from those for React: `preact/compat` has the same functions.
// `--check` only says what is old. Change the React files, then run `npm run preact`.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const files = [
  ['src/react/make.ts', 'src/preact/make.ts'],
  ['src/react/parts.ts', 'src/preact/parts.ts'],
  ['src/react/direction.ts', 'src/preact/direction.ts'],
  ['src/react/index.ts', 'src/preact/index.ts'],
  ['test/any/demo.react.tsx', 'test/any/demo.preact.tsx'],
  ['test/browser/any-react.test.ts', 'test/browser/any-preact.test.ts'],
  ['test/browser/each-react.test.ts', 'test/browser/each-preact.test.ts'],
  ['docs/react.md', 'docs/preact.md'],
  ['docs/frameworks/react.tsx', 'docs/frameworks/preact.tsx'],
  ['docs/frameworks/first/react.tsx', 'docs/frameworks/first/preact.tsx'],
];
const changes = [
  // Preact gives out each `ref` before any effect runs, and what is in it wants to take the focus then.
  [
    /useInsertionEffect\(\(\) => \{\n {4}document\.body\.append\(place\);/,
    '// Already here: Preact gives out each `ref` before any effect runs.\n  if (!place.isConnected) document.body.append(place);\n  useLayoutEffect(() => {',
  ],
  [/ {2}useInsertionEffect,\n/, ''],
  // Its event is that of the browser.
  [/key in target \? target : target\.nativeEvent/, 'target'],
  [/again\(\);/, 'again(undefined);'],
  [/@jsxImportSource react/g, '@jsxImportSource preact'],
  [/'react-dom\/client'/g, "'preact/compat/client'"],
  [/'react-dom\/server(\.browser)?'/g, "'preact-render-to-string'"],
  [/'react(-dom)?'/g, "'preact/compat'"],
  [/src\/react\//g, 'src/preact/'],
  [/demo\.react/g, 'demo.preact'],
  [/reactPart/g, 'preactPart'],
  [/ReactParts/g, 'PreactParts'],
  [/primitives\/react\b/g, 'primitives/preact'],
  [/frameworks\/((first\/)?)react\.tsx/g, 'frameworks/$1preact.tsx'],
  // The words of the guide.
  [/It needs React 19\./, 'It needs Preact 11. It uses `preact/compat`, which is a part of Preact.'],
  [/--template react-ts/, '--template preact-ts'],
  [/- In a framework with server components.*\n/, ''],
  [/React has `createPortal`/, '`preact/compat` has `createPortal`'],
  [/React 19 in Chromium/, 'Preact 11 in Chromium'],
  [/React 18 is/, 'Preact 10 is'],
  [/(?<!`)\bReact\b/g, 'Preact'],
];
const old = [];
for (const [from, to] of files) {
  const text = changes.reduce((text, [a, b]) => text.replace(a, b), readFileSync(from, 'utf8'));
  const about = to.endsWith('.md') ? '' : `// Written by \`npm run preact\` from \`${from}\`. Change that one.\n`;
  // What names the JSX has to stand first.
  const jsx = /^\/\*\* @jsx.*\n/.exec(text)?.[0] ?? '';
  const now = jsx + about + text.slice(jsx.length);
  if (existsSync(to) && readFileSync(to, 'utf8') === now) continue;
  old.push(to);
  if (process.argv.includes('--check')) continue;
  mkdirSync(dirname(to), { recursive: true });
  writeFileSync(to, now);
}
if (old.length)
  console.log(`${process.argv.includes('--check') ? 'Old, run `npm run preact`' : 'Written'}: ${old.join(', ')}`);
if (old.length && process.argv.includes('--check')) process.exitCode = 1;
