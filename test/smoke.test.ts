import { expect, test } from 'vitest';
import { version } from '../src/index.js';

test('the package has a version', () => {
  expect(typeof version).toBe('string');
});
