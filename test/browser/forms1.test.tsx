import { render } from '@brishstack/web';
import axe from 'axe-core';
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Field } from '../../src/libraries/brishstack/field/index.js';
import { RadioGroup } from '../../src/libraries/brishstack/radio-group/index.js';
import { Slider } from '../../src/libraries/brishstack/slider/index.js';

let host: HTMLElement | undefined;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  host = dispose = undefined;
  for (const el of document.head.querySelectorAll('style[data-test]')) el.remove();
});
const mount = (view: () => unknown) => {
  const css = document.head.appendChild(document.createElement('style'));
  css.setAttribute('data-test', '');
  css.textContent =
    'body { margin: 0 } [data-slider] { position: relative; width: 200px; height: 20px; touch-action: none } [role="slider"] { position: absolute; width: 10px; height: 20px; background: #333 }';
  host = document.body.appendChild(document.createElement('main'));
  dispose = render(view as never, host);
};
const $ = (selector: string) => host?.querySelector(selector) as HTMLElement;

const Demo = (props: { dir?: 'rtl'; orientation?: 'vertical' }) => (
  <div dir={props.dir}>
    <RadioGroup.Root aria-label="Size" defaultValue="a">
      <RadioGroup.Item value="a" aria-label="a" />
      <RadioGroup.Item value="b" aria-label="b" />
    </RadioGroup.Root>
    <Slider.Root data-slider="" defaultValue={[50]} orientation={props.orientation}>
      <Slider.Track style="position:absolute;inset:0">
        <Slider.Range />
      </Slider.Track>
      <Slider.Thumb aria-label="Volume" />
    </Slider.Root>
    <Field.Root invalid>
      <Field.Label>Name</Field.Label>
      <Field.Control />
      <Field.Error>Required</Field.Error>
    </Field.Root>
  </div>
);
const value = () => Number($('[role="slider"]').getAttribute('aria-valuenow'));
const pointer = (type: string, x: number, y: number, target: Element) =>
  target.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, button: 0, pointerId: 1, bubbles: true }));

test('a press and drag on the track sets the value, and release ends it', () => {
  mount(() => <Demo />);
  const root = $('[data-slider]');
  const r = root.getBoundingClientRect();
  pointer('pointerdown', r.left + r.width * 0.25, r.top + 5, root);
  expect(value()).toBe(25);
  pointer('pointermove', r.left + r.width * 0.75, r.top + 5, root);
  expect(value()).toBe(75);
  pointer('pointermove', r.left - 50, r.top + 5, root);
  expect(value()).toBe(0);
  pointer('pointerup', r.left, r.top + 5, root);
  pointer('pointermove', r.right, r.top + 5, root);
  expect(value()).toBe(0);
});

test('right-to-left mirrors the pointer and the left and right arrows', async () => {
  mount(() => <Demo dir="rtl" />);
  const root = $('[data-slider]');
  const r = root.getBoundingClientRect();
  pointer('pointerdown', r.left + r.width * 0.25, r.top + 5, root);
  pointer('pointerup', r.left, r.top, root);
  expect(value()).toBe(75);
  $('[role="slider"]').focus();
  await userEvent.keyboard('{ArrowLeft}');
  expect(value()).toBe(76);
});

test('a vertical slider grows upward', () => {
  mount(() => <Demo orientation="vertical" />);
  const root = $('[data-slider]');
  root.style.height = '100px';
  const r = root.getBoundingClientRect();
  pointer('pointerdown', r.left + 5, r.bottom - r.height * 0.8, root);
  expect(value()).toBe(80);
});

test('arrows move between radios and check them', async () => {
  mount(() => <Demo />);
  $('[aria-label="a"]').focus();
  await userEvent.keyboard('{ArrowDown}');
  expect(document.activeElement?.getAttribute('aria-label')).toBe('b');
  expect(document.activeElement?.getAttribute('aria-checked')).toBe('true');
});

test('axe finds no violations', async () => {
  mount(() => <Demo />);
  const results = await axe.run(host!);
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)).toEqual([]);
});
