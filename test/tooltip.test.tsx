import { render } from '@brishstack/web';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Tooltip } from '../src/libraries/brishstack/tooltip/index.js';

let host: HTMLElement;
let dispose: () => void;
beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  dispose();
  host.remove();
  document.body.textContent = '';
  vi.useRealTimers();
});
const mount = (view: () => unknown) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
};
const $ = (selector: string) => document.querySelector(selector) as HTMLElement;
const tip = () => document.querySelector('[role="tooltip"]') as HTMLElement | null;
const pointer = (el: Element, type: string, pointerType = 'mouse') =>
  el.dispatchEvent(new PointerEvent(type, { pointerType, bubbles: type === 'pointerdown' }));
const hover = (el: Element) => pointer(el, 'pointerenter');
const leave = (el: Element) => pointer(el, 'pointerleave');

const One = (props: { disabled?: boolean } = {}) => (
  <Tooltip.Root disabled={props.disabled}>
    <Tooltip.Trigger id="t" aria-describedby="help">
      Save
    </Tooltip.Trigger>
    <Tooltip.Content>Saves your work</Tooltip.Content>
  </Tooltip.Root>
);

test('hovering opens it after the delay, not before, and describes the trigger', () => {
  mount(() => <One />);
  hover($('#t'));
  vi.advanceTimersByTime(699);
  expect(tip()).toBeNull();
  vi.advanceTimersByTime(1);
  expect(tip()?.textContent).toBe('Saves your work');
  expect($('#t').getAttribute('aria-describedby')).toBe(`help ${tip()?.id}`);
});

test('leaving before the delay ends cancels it; leaving after closes it later', () => {
  mount(() => <One />);
  hover($('#t'));
  vi.advanceTimersByTime(300);
  leave($('#t'));
  vi.advanceTimersByTime(1000);
  expect(tip()).toBeNull();
  hover($('#t'));
  vi.advanceTimersByTime(700);
  leave($('#t'));
  vi.advanceTimersByTime(299);
  expect(tip()).not.toBeNull();
  vi.advanceTimersByTime(1);
  expect(tip()).toBeNull();
  expect($('#t').getAttribute('aria-describedby')).toBe('help');
});

test('moving onto the content keeps it open, leaving the content closes it', () => {
  mount(() => <One />);
  hover($('#t'));
  vi.advanceTimersByTime(700);
  leave($('#t'));
  hover(tip() as HTMLElement);
  vi.advanceTimersByTime(1000);
  expect(tip()).not.toBeNull();
  leave(tip() as HTMLElement);
  vi.advanceTimersByTime(300);
  expect(tip()).toBeNull();
});

test('a touch does not open it', () => {
  mount(() => <One />);
  pointer($('#t'), 'pointerenter', 'touch');
  vi.advanceTimersByTime(2000);
  expect(tip()).toBeNull();
});

test('pressing the trigger closes it, and it stays closed until the pointer leaves', () => {
  mount(() => <One />);
  hover($('#t'));
  vi.advanceTimersByTime(700);
  pointer($('#t'), 'pointerdown');
  expect(tip()).toBeNull();
  hover($('#t'));
  vi.advanceTimersByTime(2000);
  expect(tip()).toBeNull();
  leave($('#t'));
  hover($('#t'));
  vi.advanceTimersByTime(700);
  expect(tip()).not.toBeNull();
});

test('disabled never opens', () => {
  mount(() => <One disabled />);
  hover($('#t'));
  vi.advanceTimersByTime(2000);
  expect(tip()).toBeNull();
});

test('Escape closes it at once', () => {
  mount(() => <One />);
  hover($('#t'));
  vi.advanceTimersByTime(700);
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  expect(tip()).toBeNull();
});

test('in a Provider, the next tooltip opens at once within the skip window', () => {
  mount(() => (
    <Tooltip.Provider openDelay={500} closeDelay={0} skipDelay={200}>
      <Tooltip.Root>
        <Tooltip.Trigger id="a">A</Tooltip.Trigger>
        <Tooltip.Content>first</Tooltip.Content>
      </Tooltip.Root>
      <Tooltip.Root>
        <Tooltip.Trigger id="b">B</Tooltip.Trigger>
        <Tooltip.Content>second</Tooltip.Content>
      </Tooltip.Root>
    </Tooltip.Provider>
  ));
  hover($('#a'));
  vi.advanceTimersByTime(500);
  leave($('#a'));
  vi.advanceTimersByTime(0);
  hover($('#b'));
  vi.advanceTimersByTime(0);
  expect(tip()?.textContent).toBe('second');
  leave($('#b'));
  vi.advanceTimersByTime(500);
  hover($('#a'));
  vi.advanceTimersByTime(499);
  expect(tip()).toBeNull();
  vi.advanceTimersByTime(1);
  expect(tip()?.textContent).toBe('first');
});
