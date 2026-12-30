import { signal } from '@brishstack/js';
import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { Presence } from '../../src/libraries/brishstack/presence/index.js';

let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  dispose = undefined;
  document.body.textContent = '';
  for (const el of document.head.querySelectorAll('style[data-test]')) el.remove();
});

const css = (text: string) => {
  const style = document.head.appendChild(document.createElement('style'));
  style.setAttribute('data-test', '');
  style.textContent = text;
};
const mount = (present: () => boolean) => {
  const host = document.body.appendChild(document.createElement('div'));
  dispose = render(
    () => <Presence present={present()}>{(api) => <div id="box" ref={api.ref} data-state={api.state()} />}</Presence>,
    host,
  );
  return host;
};
const box = () => document.getElementById('box');
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

test('with no animation the element goes in the same tick', () => {
  const [open, setOpen] = signal(true);
  mount(open);
  expect(box()).not.toBeNull();
  setOpen(false);
  expect(box()).toBeNull();
});

test('it appears again when present turns true', () => {
  const [open, setOpen] = signal(false);
  mount(open);
  expect(box()).toBeNull();
  setOpen(true);
  expect(box()?.getAttribute('data-state')).toBe('open');
});

test('a CSS animation on the closed state keeps the element until it ends', async () => {
  css('@keyframes out { to { opacity: 0 } } #box[data-state="closed"] { animation: out 120ms linear forwards }');
  const [open, setOpen] = signal(true);
  mount(open);
  setOpen(false);
  expect(box()?.getAttribute('data-state')).toBe('closed');
  await wait(40);
  expect(box()).not.toBeNull();
  await vi.waitFor(() => expect(box()).toBeNull(), { timeout: 2000 });
});

test('a CSS transition on the closed state keeps the element until it ends', async () => {
  css(
    '#box { transition: opacity 120ms linear } #box[data-state="open"] { opacity: 1 } #box[data-state="closed"] { opacity: 0 }',
  );
  const [open, setOpen] = signal(true);
  mount(open);
  await wait(20);
  setOpen(false);
  await wait(40);
  expect(box()).not.toBeNull();
  await vi.waitFor(() => expect(box()).toBeNull(), { timeout: 2000 });
});

test('turning back to present during the exit cancels the removal', async () => {
  css('@keyframes out { to { opacity: 0 } } #box[data-state="closed"] { animation: out 120ms linear forwards }');
  const [open, setOpen] = signal(true);
  mount(open);
  setOpen(false);
  await wait(40);
  setOpen(true);
  await wait(250);
  expect(box()).not.toBeNull();
  expect(box()?.getAttribute('data-state')).toBe('open');
});

test('an animation that never ends does not keep the element forever', async () => {
  css('@keyframes spin { to { transform: rotate(1turn) } } #box { animation: spin 1s linear infinite }');
  const [open, setOpen] = signal(true);
  mount(open);
  setOpen(false);
  await vi.waitFor(() => expect(box()).toBeNull(), { timeout: 500 });
});
