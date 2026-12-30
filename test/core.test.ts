import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

/** Every file that `path` brings along, and the packages those import. Types do not count: they are gone when it runs. */
function reaches(path: string) {
  const files = new Set<string>();
  const packages = new Set<string>();
  const visit = (url: URL) => {
    if (files.has(url.href)) return;
    files.add(url.href);
    for (const [, from] of readFileSync(url, 'utf8').matchAll(/^(?:import|export)(?! type)[^;]*? from '([^']+)'/gms)) {
      if (!from!.startsWith('.')) packages.add(from!);
      else visit(new URL(from!.replace(/\.js$/, '.ts'), url));
    }
  };
  visit(new URL(`../src/${path}/index.ts`, import.meta.url));
  return [...packages].sort();
}

const SIGNALS = ['@brishstack/signals', '@brishstack/signals/internal'];

test('the core knows no library', () => {
  expect(reaches('core')).toEqual(SIGNALS);
});

test('the parts for React need nothing of BrishStack but signals', () => {
  expect(reaches('react')).toEqual([...SIGNALS, 'react', 'react-dom']);
});

test('an app gets only the components it uses', async () => {
  const { build } = await import('esbuild');
  const bundle = async (names: string) => {
    const { outputFiles } = await build({
      stdin: {
        contents: `export { ${names} } from './src/react/index.ts'`,
        resolveDir: new URL('..', import.meta.url).pathname,
      },
      bundle: true,
      format: 'esm',
      packages: 'external',
      write: false,
    });
    return outputFiles[0]!.text;
  };
  expect(await bundle('Tabs')).not.toContain('Combobox');
  expect(await bundle('Tabs, Combobox')).toContain('Combobox');
});
