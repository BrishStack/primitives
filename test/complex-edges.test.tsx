import { createRoot, signal } from '@brishstack/signals';
import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { Calendar, createCalendar } from '../src/libraries/brishstack/calendar/index.js';
import { Carousel, createCarousel } from '../src/libraries/brishstack/carousel/index.js';
import { ColorPicker, createColorPicker, hexToHsv } from '../src/libraries/brishstack/color-picker/index.js';
import { Command } from '../src/libraries/brishstack/command/index.js';
import { createDateField, DateField } from '../src/libraries/brishstack/date-field/index.js';
import { createDatePicker, DatePicker } from '../src/libraries/brishstack/date-picker/index.js';
import { firstDayOfWeek, today, weekendDays } from '../src/internal/date.js';
import { createTimeField, TimeField } from '../src/libraries/brishstack/time-field/index.js';
import { VirtualList } from '../src/libraries/brishstack/virtual-list/index.js';

let host: HTMLElement;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  dispose = undefined;
  document.body.textContent = '';
  vi.unstubAllGlobals();
});
const mount = (view: () => unknown) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
};
const all = (s: string) => [...document.querySelectorAll<HTMLElement>(s)];
const $ = (s: string) => document.querySelector(s) as HTMLElement;
const key = (el: Element, name: string, more: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...more });
  el.dispatchEvent(event);
  return event;
};
const pointer = (el: Element, type: string, init: PointerEventInit = {}) =>
  el.dispatchEvent(new PointerEvent(type, { bubbles: true, ...init }));
const type = (el: Element, data: string | null) => el.dispatchEvent(new InputEvent('input', { data, bubbles: true }));
const tick = () => new Promise((resolve) => setTimeout(resolve));
const DAY = { year: 2027, month: 3, day: 10 };

test('parts used outside their root say so', () => {
  const orphans: (() => unknown)[] = [
    () => <Calendar.Grid />,
    () => <Carousel.Next />,
    () => <ColorPicker.Hue />,
    () => <Command.Input />,
    () => <DatePicker.Field />,
  ];
  for (const view of orphans) expect(() => mount(view)).toThrow(/@brishstack\/primitives/);
});

test('week data falls back to a short table when Intl has none', () => {
  const Real = Intl.Locale;
  vi.stubGlobal('Intl', {
    ...Intl,
    Locale: class {
      #locale: Intl.Locale;
      constructor(tag: string) {
        this.#locale = new Real(tag);
      }
      maximize() {
        return this.#locale.maximize();
      }
    },
  });
  expect([firstDayOfWeek('en-US'), firstDayOfWeek('ar-EG'), firstDayOfWeek('de-DE')]).toEqual([0, 6, 1]);
  expect(weekendDays('de-DE')).toEqual([6, 0]);
});

test('a calendar starts on today without a value, and takes its week start and focus options', async () => {
  mount(() => (
    <Calendar.Root firstDayOfWeek={6} autoFocus={true}>
      <Calendar.Grid />
    </Calendar.Root>
  ));
  await tick();
  expect((document.activeElement as HTMLElement).hasAttribute('data-today')).toBe(true);
  expect($('th').getAttribute('abbr')).toBe(
    new Intl.DateTimeFormat(navigator.language, { weekday: 'long', timeZone: 'UTC' }).format(new Date('2023-01-07')),
  );
  expect(key($('[data-today]'), 'a').defaultPrevented).toBe(false);
});

test('calendar state: controlled value moves the month, and the range holds the focus', () => {
  const [value, setValue] = signal({ year: 2027, month: 1, day: 5 });
  createRoot((done) => {
    const api = createCalendar({
      value,
      locale: 'en-US',
      min: { year: 2027, month: 1, day: 2 },
      max: { year: 2027, month: 6, day: 2 },
    });
    queueMicrotask(done);
    api.setFocused({ year: 2000, month: 1, day: 1 });
    expect(api.focused()).toEqual({ year: 2027, month: 1, day: 2 });
    api.showMonth(12);
    expect(api.focused()).toEqual({ year: 2027, month: 6, day: 2 });
    expect(api.select({ year: 2030, month: 1, day: 1 })).toBe(false);
    setValue({ year: 2027, month: 3, day: 1 });
  });
  expect(today().year).toBeGreaterThan(2000);
});

test('a date field ignores what is not a digit and keys that are not its own', () => {
  mount(() => <DateField.Root locale="en-US" defaultValue={DAY} />);
  const [month, day, year] = all('[role="spinbutton"]') as [HTMLElement, HTMLElement, HTMLElement];
  type(month, 'x');
  type(month, null);
  expect((month as HTMLInputElement).value).toBe('03');
  expect(key(month, 'a').defaultPrevented).toBe(false);
  expect(key(month, 'ArrowUp', { metaKey: true }).defaultPrevented).toBe(false);
  key(day, 'Home');
  expect(day.getAttribute('aria-valuenow')).toBe('1');
  key(day, 'End');
  expect(day.getAttribute('aria-valuenow')).toBe('31');
  key(day, 'PageUp');
  expect(day.getAttribute('aria-valuenow')).toBe('7');
  key(day, 'PageDown');
  key(year, 'Delete');
  key(year, 'ArrowUp');
  expect(year.getAttribute('aria-valuenow')).toBe(String(today().year));
  key(day, 'Backspace');
  key(day, 'ArrowDown');
  expect(day.getAttribute('aria-valuenow')).toBe('31');
  day.focus();
  key(day, 'ArrowLeft');
  expect(document.activeElement).toBe(month);
  type(month, '0');
  month.dispatchEvent(new FocusEvent('blur'));
});

test('a right-to-left, disabled or renamed field', () => {
  mount(() => (
    <>
      <div style="direction: rtl">
        <DateField.Root locale="en-US" labels={{ month: 'Mois' }} />
      </div>
      <TimeField.Root locale="en-US" disabled={true} name="at" hourCycle={24} />
    </>
  ));
  const month = $('[data-segment="month"]');
  expect(month.getAttribute('aria-label')).toBe('Mois');
  month.focus();
  key(month, 'ArrowLeft');
  const hour = $('[data-segment="hour"]');
  key(hour, 'ArrowUp');
  expect(hour.getAttribute('aria-valuenow')).toBeNull();
  expect($('[data-disabled]')).not.toBeNull();
  expect($('[data-segment="dayPeriod"]')).toBeNull();
});

test('time state: a controlled value can be refused or cleared; the period takes a, p and nothing else', () => {
  const onValueChange = vi.fn();
  mount(() => (
    <TimeField.Root locale="en-US" value={{ hour: 0, minute: 0, second: 0 }} onValueChange={onValueChange} />
  ));
  const period = $('[data-segment="dayPeriod"]');
  expect($('[data-segment="hour"]').getAttribute('aria-valuenow')).toBe('12');
  type(period, 'z');
  type(period, 'P');
  expect(onValueChange).toHaveBeenLastCalledWith({ hour: 12, minute: 0, second: 0 });
  expect(period.getAttribute('aria-valuenow')).toBe('0');
  key($('[data-segment="minute"]'), 'Backspace');
  expect(onValueChange).toHaveBeenLastCalledWith(null);
  createRoot((done) => {
    const time = createTimeField({ showSeconds: true, defaultValue: { hour: 1, minute: 2, second: 3 } });
    expect(time.items.filter((item) => typeof item !== 'string').length).toBeGreaterThanOrEqual(3);
    const date = createDateField();
    date.commit();
    expect(date.value()).toBeNull();
    const picker = createDatePicker();
    picker.setValue(DAY);
    expect(picker.value()).toEqual(DAY);
    done();
  });
});

test('colour state and pointer: bad values fall back, limits hold, a controlled colour can refuse', () => {
  expect(hexToHsv('#ff00ff')?.h).toBe(300);
  createRoot((done) => {
    const colour = createColorPicker({ value: () => 'nonsense' });
    expect(colour.value()).toBe('#000000');
    colour.set({ h: 900, s: -1, v: 100 });
    expect([colour.value(), colour.setHex('no')]).toEqual(['#000000', false]);
    done();
  });
  mount(() => (
    <ColorPicker.Root defaultValue="#00ff00">
      <ColorPicker.Area aria-label="a" />
      <ColorPicker.Hue aria-label="h" />
    </ColorPicker.Root>
  ));
  const [area, hue] = all('[role="slider"]') as [HTMLElement, HTMLElement];
  for (const name of ['ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp']) key(area, name, { shiftKey: true });
  for (const name of ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown']) key(hue, name);
  expect(key(area, 'a').defaultPrevented).toBe(false);
  expect(key(hue, 'a').defaultPrevented).toBe(false);
  const before = area.getAttribute('aria-valuetext');
  pointer(area, 'pointerdown', { button: 2 });
  pointer(area, 'pointermove', { clientX: 5 });
  pointer(area, 'pointerdown', { button: 0, pointerId: 1 });
  pointer(area, 'pointerup');
  expect(area.getAttribute('aria-valuetext')).toBe(before);
});

test('a command takes a custom filter, ignores Enter while composing, and highlights under the pointer', async () => {
  const onSelect = vi.fn();
  mount(() => (
    <Command.Root label="c" filter={(query, value) => value === query}>
      <Command.Input />
      <Command.List>
        <Command.Item value="a" onSelect={onSelect}>
          A
        </Command.Item>
        <Command.Item value="b" onSelect={onSelect}>
          B
        </Command.Item>
        <Command.Item value="c" disabled onSelect={onSelect}>
          C
        </Command.Item>
      </Command.List>
    </Command.Root>
  ));
  await tick();
  const input = $('input') as HTMLInputElement;
  const [, b, c] = all('[role="option"]') as [HTMLElement, HTMLElement, HTMLElement];
  pointer(b, 'pointermove');
  pointer(c, 'pointermove');
  expect(b.hasAttribute('data-highlighted')).toBe(true);
  expect(pointer(b, 'pointerdown', { cancelable: true })).toBe(false);
  key(input, 'Enter', { isComposing: true });
  expect(onSelect).not.toHaveBeenCalled();
  expect(key(input, 'x').defaultPrevented).toBe(false);
  input.value = 'b';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  key(input, 'ArrowDown');
  key(input, 'Enter');
  expect(onSelect).toHaveBeenLastCalledWith('b');
  input.value = 'q';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  key(input, 'ArrowDown');
  key(input, 'Enter');
  expect(onSelect).toHaveBeenCalledTimes(1);
});

test('carousel state: clamps, loops, and does nothing with no slides', () => {
  createRoot((done) => {
    const empty = createCarousel({ count: () => 0 });
    empty.next();
    expect([empty.index(), empty.canNext()]).toEqual([0, false]);
    const loop = createCarousel({ count: () => 3, loop: true, defaultIndex: 2 });
    loop.next();
    expect(loop.index()).toBe(0);
    loop.previous();
    expect([loop.index(), loop.canPrevious()]).toEqual([2, true]);
    done();
  });
});

test('a virtual list takes uneven sizes and your scroll handler', () => {
  const onScroll = vi.fn();
  mount(() => (
    <VirtualList
      count={50}
      itemSize={(i) => 10 + (i % 2) * 10}
      height={40}
      overscan={1}
      onScroll={onScroll}
      style="width: 10px"
    >
      {(i) => String(i)}
    </VirtualList>
  ));
  const scroller = $('[role="list"]').parentElement as HTMLElement;
  scroller.scrollTop = 300;
  scroller.dispatchEvent(new Event('scroll'));
  expect(onScroll).toHaveBeenCalled();
  expect(all('[role="listitem"]')[0]?.getAttribute('aria-posinset')).toBe('20');
});
