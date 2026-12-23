import { expect, test, vi } from 'vitest';
import { warn } from '../../src/internal/warn.js';

// The `development` export condition picks the real DEV; here it is off, as in a production build.
vi.mock('@brishstack/signals/internal', () => ({ DEV: false }));

test('says nothing outside development', () => {
  const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
  warn(true, 'ignored');
  expect(spy).not.toHaveBeenCalled();
});
