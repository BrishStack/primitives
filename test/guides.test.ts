import { execFileSync } from 'node:child_process';
import { globSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('the guides say what the source says', () => {
  // Exits with 1, and names the guides to renew or the words that are missing.
  expect(execFileSync(process.execPath, ['scripts/guides.mjs', '--check'], { encoding: 'utf8' })).toBe('');
}, 30_000);

it('the examples of the testing guide are the ones that run', () => {
  const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  const blocks = [
    ...read('docs/testing.md').matchAll(/```tsx test\/testing-guide\.test\.tsx check=no\n([\s\S]*?)```/g),
  ];
  expect(blocks.length).toBeGreaterThan(2);
  const file = read('test/testing-guide.test.tsx');
  for (const [, code = ''] of blocks) expect(file).toContain(code);
});

it('the help page explains every message', () => {
  const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  const page = read('docs/not-working.md');
  const messages = globSync('src/**/*.{ts,tsx}').flatMap((path) =>
    [...read(path).matchAll(/(?:Error\(|warn\()[^;]*?(['`])((?:@brishstack|[A-Z]\w+[ .]|this )(?:(?!\1).)+)\1/gs)].map(
      ([, , text = '']) => text.replace('@brishstack/primitives: ', '').replace(/\$\{.*?\}/g, '…'),
    ),
  );
  expect(messages.length).toBeGreaterThan(7);
  // All parts of one component say the same, so the page has that once.
  const isUsual = (text: string) =>
    /^(?:an? \w+ part|… part|\w+\.\w+) must be used inside <[\w…]+\.(?:Root|Viewport|…)>\.$/.test(text);
  expect(messages.filter((text) => !isUsual(text) && !page.includes(text.replace(/\.$/, '')))).toEqual([]);
});
