import { afterEach, expect, test } from 'vitest';
import { onRovingKey } from '../../src/internal/roving.js';

afterEach(() => {
  document.body.textContent = '';
});

const list = (markup: string, attrs = '') => {
  document.body.innerHTML = `<div data-bs-collection ${attrs}>${markup}</div>`;
  return document.body.firstElementChild as HTMLElement;
};
const items =
  '<button data-bs-item id="a">a</button><button data-bs-item id="b" disabled>b</button><button data-bs-item id="c">c</button><button data-bs-item id="d">d</button>';
const press = (container: HTMLElement, from: string, key: string, options: Parameters<typeof onRovingKey>[1] = {}) => {
  const el = document.getElementById(from) as HTMLElement;
  el.focus();
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  el.addEventListener('keydown', (e) => onRovingKey(e, { ...options, container: () => container }), { once: true });
  el.dispatchEvent(event);
  return { at: document.activeElement?.id, handled: event.defaultPrevented };
};

test('arrows move along the orientation, skipping disabled items, and loop', () => {
  const root = list(items);
  expect(press(root, 'a', 'ArrowRight')).toEqual({ at: 'c', handled: true });
  expect(press(root, 'c', 'ArrowLeft').at).toBe('a');
  expect(press(root, 'd', 'ArrowRight').at).toBe('a');
  expect(press(root, 'a', 'ArrowLeft').at).toBe('d');
  expect(press(root, 'a', 'ArrowDown')).toEqual({ at: 'a', handled: false });
});

test('vertical uses up and down; both uses all four', () => {
  const root = list(items);
  const vertical = { orientation: 'vertical' as const };
  expect(press(root, 'a', 'ArrowDown', vertical).at).toBe('c');
  expect(press(root, 'c', 'ArrowUp', vertical).at).toBe('a');
  expect(press(root, 'a', 'ArrowRight', vertical).handled).toBe(false);
  const both = { orientation: 'both' as const };
  expect(press(root, 'a', 'ArrowDown', both).at).toBe('c');
  expect(press(root, 'a', 'ArrowRight', both).at).toBe('c');
});

test('Home and End go to the first and last enabled item', () => {
  const root = list(items);
  expect(press(root, 'c', 'Home').at).toBe('a');
  expect(press(root, 'a', 'End').at).toBe('d');
});

test('loop: false stops at the ends', () => {
  const root = list(items);
  expect(press(root, 'd', 'ArrowRight', { loop: false }).at).toBe('d');
  expect(press(root, 'a', 'ArrowLeft', { loop: false }).at).toBe('a');
});

test('right-to-left swaps left and right', () => {
  const root = list(items, 'style="direction: rtl"');
  expect(press(root, 'a', 'ArrowLeft').at).toBe('c');
  expect(press(root, 'c', 'ArrowRight').at).toBe('a');
});

test('a nested collection keeps its items to itself', () => {
  const root = list(
    '<button data-bs-item id="a">a</button><div data-bs-collection><button data-bs-item id="inner">i</button></div><button data-bs-item id="z">z</button>',
  );
  expect(press(root, 'a', 'ArrowRight').at).toBe('z');
});

test('keys with modifiers, and keys from elsewhere, are left alone', () => {
  const root = list(items);
  const el = document.getElementById('a') as HTMLElement;
  el.focus();
  const event = new KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true, cancelable: true });
  onRovingKey(event, { container: () => root });
  expect(event.defaultPrevented).toBe(false);
});
