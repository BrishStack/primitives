import { createRoot, signal } from '@brishstack/js';
import { afterEach, expect, test, vi } from 'vitest';
import { createDismissableLayer } from '../../src/libraries/brishstack/internal/dismissable.js';
import { isTopLayer, type Layer, registerLayer } from '../../src/internal/layers.js';

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const off of cleanups.splice(0)) off();
  document.body.textContent = '';
});

const box = (): HTMLElement => document.body.appendChild(document.createElement('div'));
const layerOn = (node: Element, extra: Partial<Layer> = {}): Layer => ({ node: () => node, ...extra });
const add = (layer: Layer) => {
  const off = registerLayer(layer);
  cleanups.push(off);
  return off;
};
const pressEscape = () =>
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
const press = (target: Element) =>
  target.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, composed: true, cancelable: true }));

test('Escape goes to the top layer only, then to the next once it is gone', () => {
  const a = vi.fn();
  const b = vi.fn();
  add(layerOn(box(), { onEscape: a }));
  const offB = add(layerOn(box(), { onEscape: b }));
  pressEscape();
  expect(b).toHaveBeenCalledTimes(1);
  expect(a).not.toHaveBeenCalled();
  offB();
  pressEscape();
  expect(a).toHaveBeenCalledTimes(1);
});

test('isTopLayer follows the stack', () => {
  const first = layerOn(box());
  const second = layerOn(box());
  add(first);
  const off = add(second);
  expect(isTopLayer(second)).toBe(true);
  expect(isTopLayer(first)).toBe(false);
  off();
  expect(isTopLayer(first)).toBe(true);
});

test('a press outside the top layer reports once; inside, or on its trigger, does not', () => {
  const node = box();
  const trigger = box();
  const outside = box();
  const onOutsidePress = vi.fn();
  add(layerOn(node, { trigger: () => trigger, onOutsidePress }));
  press(node);
  press(trigger);
  expect(onOutsidePress).not.toHaveBeenCalled();
  press(outside);
  expect(onOutsidePress).toHaveBeenCalledTimes(1);
});

test('a press on a child layer does not reach the parent, which is not the top layer', () => {
  const parentNode = box();
  const childNode = box();
  const parent = vi.fn();
  const child = vi.fn();
  add(layerOn(parentNode, { onOutsidePress: parent }));
  add(layerOn(childNode, { onOutsidePress: child }));
  press(childNode);
  expect(parent).not.toHaveBeenCalled();
  expect(child).not.toHaveBeenCalled();
  press(parentNode);
  expect(child).toHaveBeenCalledTimes(1);
  expect(parent).not.toHaveBeenCalled();
});

test('the document listeners exist only while a layer does', () => {
  const add$ = vi.spyOn(document, 'addEventListener');
  const remove$ = vi.spyOn(document, 'removeEventListener');
  const off = registerLayer(layerOn(box()));
  const added = add$.mock.calls.length;
  expect(added).toBeGreaterThan(0);
  off();
  expect(remove$.mock.calls.length).toBe(added);
  add$.mockRestore();
  remove$.mockRestore();
});

test('createDismissableLayer dismisses unless the handler calls preventDefault', () => {
  const onDismiss = vi.fn();
  let prevent = false;
  const dispose = createRoot((dispose) => {
    createDismissableLayer({
      node: () => document.body,
      onEscape: (event) => prevent && event.preventDefault(),
      onDismiss,
    });
    return dispose;
  });
  cleanups.push(dispose);
  pressEscape();
  expect(onDismiss).toHaveBeenCalledTimes(1);
  prevent = true;
  pressEscape();
  expect(onDismiss).toHaveBeenCalledTimes(1);
});

test('createDismissableLayer honours enabled, escape and outsidePress', () => {
  const [enabled, setEnabled] = signal(false);
  const [escapeOn, setEscapeOn] = signal(true);
  const onDismiss = vi.fn();
  const dispose = createRoot((dispose) => {
    createDismissableLayer({ node: () => box(), enabled, escape: escapeOn, outsidePress: () => false, onDismiss });
    return dispose;
  });
  cleanups.push(dispose);
  pressEscape();
  expect(onDismiss).not.toHaveBeenCalled();
  setEnabled(true);
  pressEscape();
  expect(onDismiss).toHaveBeenCalledTimes(1);
  setEscapeOn(false);
  pressEscape();
  press(document.body);
  expect(onDismiss).toHaveBeenCalledTimes(1);
  setEnabled(false);
  setEscapeOn(true);
  pressEscape();
  expect(onDismiss).toHaveBeenCalledTimes(1);
});

test('a layer with no outside-press handler lets the press through, but a press inside it counts as inside', () => {
  const dialogNode = box();
  const tipNode = box();
  const onOutsidePress = vi.fn();
  add(layerOn(dialogNode, { onOutsidePress }));
  add(layerOn(tipNode));
  press(tipNode);
  expect(onOutsidePress).not.toHaveBeenCalled();
  press(box());
  expect(onOutsidePress).toHaveBeenCalledTimes(1);
});

test('a touch outside dismisses on the tap, so scrolling the page with a finger does not', () => {
  const node = box();
  const outside = box();
  const onOutsidePress = vi.fn();
  add(layerOn(node, { onOutsidePress }));
  const touch = () =>
    outside.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true, composed: true }));
  touch();
  expect(onOutsidePress).not.toHaveBeenCalled();
  outside.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
  expect(onOutsidePress).toHaveBeenCalledTimes(1);
  // A scroll ends with no click: the next tap elsewhere is its own.
  touch();
  node.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse', bubbles: true, composed: true }));
  node.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
  expect(onOutsidePress).toHaveBeenCalledTimes(1);
});
