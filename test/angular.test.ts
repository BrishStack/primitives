import { execFileSync } from 'node:child_process';
import { expect, it } from 'vitest';

it('the parts for Angular are as the source says', () => {
  expect(execFileSync(process.execPath, ['scripts/angular.mjs', '--check'], { encoding: 'utf8' })).toBe('');
}, 60_000);
