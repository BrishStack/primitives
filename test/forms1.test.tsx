import { signal } from '@brishstack/js';
import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { Field } from '../src/libraries/brishstack/field/index.js';
import { RadioGroup } from '../src/libraries/brishstack/radio-group/index.js';
import { Slider } from '../src/libraries/brishstack/slider/index.js';

let host: HTMLElement;
let dispose: () => void;
afterEach(() => {
  dispose();
  host.remove();
});
const mount = (view: () => unknown) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
};
const all = (selector: string) => [...host.querySelectorAll<HTMLElement>(selector)];
const $ = <T extends HTMLElement = HTMLElement>(selector: string) => host.querySelector(selector) as T;
const key = (el: HTMLElement, name: string) => {
  el.focus();
  el.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
};

const Radios = (props: Record<string, unknown>) => (
  <form>
    <RadioGroup.Root name="size" aria-label="Size" {...props}>
      <RadioGroup.Item value="s">
        <RadioGroup.Indicator>*</RadioGroup.Indicator>S
      </RadioGroup.Item>
      <RadioGroup.Item value="m">
        <RadioGroup.Indicator>*</RadioGroup.Indicator>M
      </RadioGroup.Item>
      <RadioGroup.Item value="l" disabled>
        L
      </RadioGroup.Item>
    </RadioGroup.Root>
  </form>
);
const checked = () => all('[role="radio"]').map((r) => r.getAttribute('aria-checked'));
const stops = () => all('[role="radio"]').map((r) => r.tabIndex);
const sent = () => new FormData($<HTMLFormElement>('form')).get('size');

test('a radio group checks one, has one tab stop, and submits it', () => {
  const onValueChange = vi.fn();
  mount(() => <Radios onValueChange={onValueChange} />);
  expect($('[role="radiogroup"]').getAttribute('aria-label')).toBe('Size');
  expect(stops()).toEqual([0, -1, -1]);
  expect(sent()).toBeNull();
  (all('[role="radio"]')[1] as HTMLElement).click();
  expect(checked()).toEqual(['false', 'true', 'false']);
  expect(stops()).toEqual([-1, 0, -1]);
  expect(sent()).toBe('m');
  expect(onValueChange).toHaveBeenLastCalledWith('m');
  expect(all('[role="radio"]')[1]?.textContent).toBe('*M');
  expect(all('[role="radio"]')[0]?.textContent).toBe('S');
});

test('arrow keys move and check, skipping disabled ones', () => {
  mount(() => <Radios defaultValue="s" />);
  const [s] = all('[role="radio"]') as [HTMLElement];
  key(s, 'ArrowDown');
  expect(checked()).toEqual(['false', 'true', 'false']);
  key(all('[role="radio"]')[1] as HTMLElement, 'ArrowRight');
  expect(checked()).toEqual(['true', 'false', 'false']);
});

test('a slider reports its value and moves with the keyboard within bounds', () => {
  const onValueChange = vi.fn();
  mount(() => (
    <Slider.Root defaultValue={[50]} min={0} max={100} step={5} onValueChange={onValueChange}>
      <Slider.Track>
        <Slider.Range />
      </Slider.Track>
      <Slider.Thumb aria-label="Volume" />
    </Slider.Root>
  ));
  const thumb = $('[role="slider"]');
  const now = () => thumb.getAttribute('aria-valuenow');
  expect([thumb.getAttribute('aria-valuemin'), thumb.getAttribute('aria-valuemax'), now(), thumb.tabIndex]).toEqual([
    '0',
    '100',
    '50',
    0,
  ]);
  key(thumb, 'ArrowRight');
  expect(now()).toBe('55');
  key(thumb, 'ArrowDown');
  expect(now()).toBe('50');
  key(thumb, 'PageUp');
  expect(now()).toBe('100');
  key(thumb, 'ArrowUp');
  expect(now()).toBe('100');
  key(thumb, 'Home');
  expect(now()).toBe('0');
  key(thumb, 'End');
  expect(now()).toBe('100');
  expect(onValueChange).toHaveBeenLastCalledWith([100]);
  expect(thumb.style.insetInlineStart).toBe('100%');
});

test('a range slider keeps its thumbs in order and names each value in the form', () => {
  mount(() => (
    <form>
      <Slider.Root name="price" defaultValue={[20, 80]}>
        <Slider.Thumb index={0} aria-label="Lowest" />
        <Slider.Thumb index={1} aria-label="Highest" />
      </Slider.Root>
    </form>
  ));
  const [low, high] = all('[role="slider"]') as [HTMLElement, HTMLElement];
  expect(low.getAttribute('aria-valuemax')).toBe('80');
  expect(high.getAttribute('aria-valuemin')).toBe('20');
  key(low, 'End');
  expect(low.getAttribute('aria-valuenow')).toBe('80');
  expect(new FormData($<HTMLFormElement>('form')).getAll('price')).toEqual(['80', '80']);
});

test('a disabled slider does not move and leaves the tab order', () => {
  mount(() => (
    <Slider.Root disabled defaultValue={[5]}>
      <Slider.Thumb aria-label="x" />
    </Slider.Root>
  ));
  const thumb = $('[role="slider"]');
  key(thumb, 'ArrowRight');
  expect(thumb.getAttribute('aria-valuenow')).toBe('5');
  expect(thumb.tabIndex).toBe(-1);
  expect(thumb.getAttribute('aria-disabled')).toBe('true');
});

test('Field ties label, description and error to its control', () => {
  const [invalid, setInvalid] = signal(false);
  mount(() => (
    <Field.Root invalid={invalid()} required>
      <Field.Label>Email</Field.Label>
      <Field.Control type="email" />
      <Field.Description>We never share it.</Field.Description>
      <Field.Error>Enter an address.</Field.Error>
    </Field.Root>
  ));
  const input = $<HTMLInputElement>('input');
  const label = $('label');
  expect(label.getAttribute('for')).toBe(input.id);
  expect(input.required).toBe(true);
  expect(input.hasAttribute('aria-invalid')).toBe(false);
  expect(host.textContent).not.toContain('Enter an address.');
  const described = () => input.getAttribute('aria-describedby')?.split(' ') ?? [];
  expect(described()).toHaveLength(1);
  setInvalid(true);
  expect(input.getAttribute('aria-invalid')).toBe('true');
  expect(host.textContent).toContain('Enter an address.');
  expect(described()).toHaveLength(2);
});

test('Field passes disabled on, and as changes the control', () => {
  mount(() => (
    <Field.Root disabled>
      <Field.Label>Bio</Field.Label>
      <Field.Control as="textarea" />
    </Field.Root>
  ));
  const area = $<HTMLTextAreaElement>('textarea');
  expect(area.disabled).toBe(true);
  expect(area.hasAttribute('aria-describedby')).toBe(false);
});
