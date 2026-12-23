import { afterEach, beforeEach, expect, test, vi } from 'vitest';

beforeEach(() => {
  vi.resetModules();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
});

test('warns once per message, only when the condition holds', async () => {
  const { warn } = await import('../../src/internal/warn.js');
  warn(false, 'nothing');
  warn(true, 'Dialog needs a Title');
  warn(true, 'Dialog needs a Title');
  expect(console.warn).toHaveBeenCalledExactlyOnceWith('@brishstack/primitives: Dialog needs a Title');
});
