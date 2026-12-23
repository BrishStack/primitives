import { userEvent } from 'vitest/browser';
import { afterEach, expect, test, vi } from 'vitest';
import { type Layer, registerLayer } from '../../src/internal/layers.js';

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const off of cleanups.splice(0)) off();
  document.body.textContent = '';
});

const box = (label: string, parent: ParentNode = document.body) => {
  const el = parent.appendChild(document.createElement('div'));
  el.textContent = label;
  el.style.cssText = 'padding: 20px; margin: 10px; border: 1px solid';
  return el;
};
const add = (layer: Layer) => cleanups.push(registerLayer(layer));

test('a real press outside reports; a real press inside does not', async () => {
  const inside = box('inside');
  const outside = box('outside');
  const onOutsidePress = vi.fn();
  add({ node: () => inside, onOutsidePress });
  await userEvent.click(inside);
  expect(onOutsidePress).not.toHaveBeenCalled();
  await userEvent.click(outside);
  expect(onOutsidePress).toHaveBeenCalledTimes(1);
});

test('Escape from the keyboard reaches only the top layer', async () => {
  const lower = vi.fn();
  const upper = vi.fn();
  add({ node: () => box('a'), onEscape: lower });
  add({ node: () => box('b'), onEscape: upper });
  await userEvent.keyboard('{Escape}');
  expect(upper).toHaveBeenCalledTimes(1);
  expect(lower).not.toHaveBeenCalled();
});

test('a layer inside a shadow root: a press in it is inside, a press outside it is outside (Review Focus 5)', async () => {
  const host = box('host');
  const shadow = host.attachShadow({ mode: 'open' });
  const inner = box('inner', shadow);
  const outside = box('outside');
  const onOutsidePress = vi.fn();
  add({ node: () => inner, onOutsidePress });
  await userEvent.click(inner);
  expect(onOutsidePress).not.toHaveBeenCalled();
  await userEvent.click(outside);
  expect(onOutsidePress).toHaveBeenCalledTimes(1);
});

test('a layer whose node is in the page: a press in an open shadow root inside the layer is inside', async () => {
  const node = box('node');
  const shadow = node.attachShadow({ mode: 'open' });
  const nested = box('nested', shadow);
  const onOutsidePress = vi.fn();
  add({ node: () => node, onOutsidePress });
  await userEvent.click(nested);
  expect(onOutsidePress).not.toHaveBeenCalled();
});

test('a press on the trigger is not outside, even though it is not in the layer', async () => {
  const node = box('layer');
  const trigger = box('trigger');
  const onOutsidePress = vi.fn();
  add({ node: () => node, trigger: () => trigger, onOutsidePress });
  await userEvent.click(trigger);
  expect(onOutsidePress).not.toHaveBeenCalled();
});

test('focus moving outside reports only for a layer that asks for it', async () => {
  const node = box('layer');
  const outside = document.body.appendChild(document.createElement('button'));
  outside.textContent = 'outside';
  const onOutsidePress = vi.fn();
  const off = registerLayer({ node: () => node, onOutsidePress });
  outside.focus();
  expect(onOutsidePress).not.toHaveBeenCalled();
  off();
  outside.blur();
  add({ node: () => node, onOutsidePress, dismissOnFocusOutside: true });
  outside.focus();
  expect(onOutsidePress).toHaveBeenCalledTimes(1);
});
