import { createRoot } from '@brishstack/js';
import { expect, test } from 'vitest';
import { createIds } from '../../src/internal/ids.js';

test('each call returns its own base, and each part adds its name', () => {
  createRoot(() => {
    const a = createIds('trigger', 'content');
    const b = createIds('trigger', 'content');
    expect(a.trigger).not.toBe(b.trigger);
    expect(a.trigger).toMatch(/-trigger$/);
    expect(a.content).toMatch(/-content$/);
    expect(a.trigger.replace(/-trigger$/, '')).toBe(a.content.replace(/-content$/, ''));
  });
});

test('the strings are stable for one call', () => {
  createRoot(() => {
    const ids = createIds('title');
    expect(ids.title).toBe(ids.title);
  });
});
