import { afterEach, expect, test } from 'vitest';
import { lockScroll } from '../../src/internal/scroll-lock.js';

afterEach(() => {
  document.documentElement.removeAttribute('style');
  document.body.textContent = '';
});

const tall = () => {
  const el = document.body.appendChild(document.createElement('div'));
  el.style.height = '5000px';
  return el;
};

test('the first lock hides the page scrollbar and the last unlock restores the styles byte for byte', () => {
  const root = document.documentElement;
  root.style.cssText = 'color: red; overflow-y: scroll';
  const before = root.style.cssText;
  tall();
  const unlockA = lockScroll();
  expect(getComputedStyle(root).overflow).toBe('hidden');
  const unlockB = lockScroll();
  unlockA();
  expect(getComputedStyle(root).overflow).toBe('hidden');
  unlockB();
  expect(root.style.cssText).toBe(before);
});

test('calling an unlock twice does not unlock someone else', () => {
  tall();
  const unlockA = lockScroll();
  const unlockB = lockScroll();
  unlockA();
  unlockA();
  expect(getComputedStyle(document.documentElement).overflow).toBe('hidden');
  unlockB();
  expect(getComputedStyle(document.documentElement).overflow).not.toBe('hidden');
});

test('the page does not change width when the scrollbar goes', () => {
  tall();
  const root = document.documentElement;
  const unlock = lockScroll();
  const width = root.getBoundingClientRect().width;
  const content = document.body.getBoundingClientRect().width;
  unlock();
  expect(root.getBoundingClientRect().width).toBe(width);
  // The content area is the same with the scrollbar back as it was while locked (padding stands in for it).
  expect(Math.round(document.body.getBoundingClientRect().width)).toBe(Math.round(content));
});
