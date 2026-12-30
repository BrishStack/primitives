import { render } from '@brishstack/web';
import axe from 'axe-core';
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Calendar } from '../../src/libraries/brishstack/calendar/index.js';
import { DateField } from '../../src/libraries/brishstack/date-field/index.js';
import { DatePicker } from '../../src/libraries/brishstack/date-picker/index.js';
import { TimeField } from '../../src/libraries/brishstack/time-field/index.js';

let host: HTMLElement | undefined;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  host = dispose = undefined;
  document.body.textContent = '';
});
const mount = (view: () => unknown) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
};
const $ = (selector: string) => document.querySelector(selector) as HTMLElement;
const press = (keys: string) => userEvent.keyboard(keys);
const focused = () => document.activeElement as HTMLInputElement;
const clean = async () => {
  const result = await axe.run(document.body, { rules: { region: { enabled: false } } });
  expect(result.violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
};
const DATE = { year: 2026, month: 12, day: 23 };

test('the calendar is walked and chosen from with real keys, and passes axe', async () => {
  const onValueChange = vi.fn();
  mount(() => (
    <Calendar.Root locale="en-US" defaultValue={DATE} onValueChange={onValueChange}>
      <Calendar.Previous aria-label="Previous month">‹</Calendar.Previous>
      <Calendar.Heading />
      <Calendar.Next aria-label="Next month">›</Calendar.Next>
      <Calendar.Grid />
    </Calendar.Root>
  ));
  $('[data-date="2026-12-23"]').focus();
  await press('{ArrowDown}{ArrowDown}');
  await vi.waitFor(() => expect(focused().dataset.date).toBe('2027-01-06'));
  await press('{Enter}');
  expect(onValueChange).toHaveBeenLastCalledWith({ year: 2027, month: 1, day: 6 });
  await clean();
});

test('a right-to-left calendar mirrors the arrows', async () => {
  mount(() => (
    <div dir="rtl" lang="ar">
      <Calendar.Root locale="ar" defaultValue={DATE}>
        <Calendar.Heading />
        <Calendar.Grid />
      </Calendar.Root>
    </div>
  ));
  $('[data-date="2026-12-23"]').focus();
  await press('{ArrowLeft}');
  await vi.waitFor(() => expect(focused().dataset.date).toBe('2026-12-24'));
});

test('a date and a time are typed with real keys, and Tab leaves the field', async () => {
  const onDate = vi.fn();
  const onTime = vi.fn();
  mount(() => (
    <>
      <DateField.Root locale="en-GB" aria-label="Born" onValueChange={onDate} />
      <TimeField.Root locale="en-US" aria-label="At" onValueChange={onTime} />
    </>
  ));
  $('[data-segment="day"]').focus();
  await userEvent.keyboard('5111990');
  expect(onDate).toHaveBeenCalledTimes(1);
  expect(onDate).toHaveBeenLastCalledWith({ year: 1990, month: 11, day: 5 });
  $('[data-segment="hour"]').focus();
  await userEvent.keyboard('0745p');
  expect(onTime).toHaveBeenLastCalledWith({ hour: 19, minute: 45, second: 0 });
  $('[data-segment="day"]').focus();
  await userEvent.tab();
  expect(focused().dataset.segment).toBe('month');
  await clean();
});

test('the date picker opens on the chosen day, and Escape returns to the button', async () => {
  mount(() => (
    <DatePicker.Root locale="en-US" defaultValue={DATE}>
      <DatePicker.Field aria-label="Due" />
      <DatePicker.Trigger>Choose</DatePicker.Trigger>
      <DatePicker.Content aria-label="Due date">
        <DatePicker.Calendar>
          <Calendar.Previous aria-label="Previous month">‹</Calendar.Previous>
          <Calendar.Heading />
          <Calendar.Grid />
        </DatePicker.Calendar>
      </DatePicker.Content>
    </DatePicker.Root>
  ));
  const trigger = $('button[aria-haspopup]');
  await userEvent.click(trigger);
  await vi.waitFor(() => expect(focused().dataset.date).toBe('2026-12-23'));
  await clean();
  await press('{Escape}');
  await vi.waitFor(() => expect($('[role="dialog"]')).toBeNull());
  expect(focused()).toBe(trigger);
});

/** The parts from left to right, as the browser draws the plain text of `Intl` in that direction. */
const drawn = (locale: string, dir: string, options: Intl.DateTimeFormatOptions, types: string[]) => {
  const text = document.body.appendChild(document.createElement('p'));
  text.dir = dir;
  const parts = new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).formatToParts(
    new Date(Date.UTC(2026, 11, 24, 9, 35)),
  );
  text.textContent = parts.map((part) => part.value).join('');
  let at = 0;
  const places = parts.map(({ type, value }) => {
    const range = document.createRange();
    range.setStart(text.firstChild as Text, at);
    at += value.length;
    range.setEnd(text.firstChild as Text, at);
    return { type, left: range.getBoundingClientRect().left };
  });
  text.remove();
  return places
    .filter(({ type }) => types.includes(type))
    .sort((a, b) => a.left - b.left)
    .map(({ type }) => type);
};
const left = (el: Element) => el.getBoundingClientRect().left;
const fields = (group: string) =>
  [...$(`[aria-label="${group}"]`).querySelectorAll<HTMLInputElement>('[data-segment]')].sort(
    (a, b) => left(a) - left(b),
  );
const names = (group: string) => fields(group).map((el) => el.dataset.segment as string);

test.each([
  ['en', 'ltr'],
  ['ko', 'ltr'],
  ['en', 'rtl'],
  ['ar', 'rtl'],
  ['ar-EG', 'rtl'],
  ['he', 'rtl'],
  ['fa', 'rtl'],
  ['ur', 'rtl'],
  ['sd', 'rtl'],
  ['cs', 'rtl'],
  ['ko', 'rtl'],
  ['zh-TW', 'rtl'],
])('%s in %s: the parts are where plain text has them, and the arrows go to that side', async (locale, dir) => {
  const time = { hour: 9, minute: 35, second: 0 };
  // As inline text, and as a row.
  for (const style of ['', 'display: flex']) {
    mount(() => (
      <div dir={dir as 'rtl'}>
        <DateField.Root locale={locale} aria-label="Day" defaultValue={DATE} style={style} />
        <TimeField.Root locale={locale} aria-label="Half" hourCycle={12} defaultValue={time} style={style} />
        <TimeField.Root locale={locale} aria-label="Whole" hourCycle={24} defaultValue={time} style={style} />
      </div>
    ));
    const clock = { hour: '2-digit', minute: '2-digit' } as const;
    const day = { year: 'numeric', month: '2-digit', day: '2-digit' } as const;
    const calendar = 'gregory';
    expect(names('Day')).toEqual(drawn(locale, dir, { ...day, calendar }, ['year', 'month', 'day']));
    const half = drawn(locale, dir, { ...clock, hourCycle: 'h12' }, ['hour', 'minute', 'dayPeriod']);
    expect(names('Half')).toEqual(half);
    expect(names('Whole')).toEqual(drawn(locale, dir, { ...clock, hourCycle: 'h23' }, ['hour', 'minute']));
    for (const group of ['Day', 'Half', 'Whole']) {
      const order = fields(group);
      order[0]?.focus();
      for (const next of [...order.slice(1), order.at(-1)]) {
        await press('{ArrowRight}');
        expect(focused()).toBe(next);
      }
      for (const next of [...order.slice(0, -1).reverse(), order[0]]) {
        await press('{ArrowLeft}');
        expect(focused()).toBe(next);
      }
    }
    dispose?.();
    host?.remove();
  }
});

test('right to left, typing and Tab go on in reading order, and a clock with letters stays a clock', async () => {
  const onDate = vi.fn();
  mount(() => (
    <div dir="rtl">
      <DateField.Root locale="ar-EG" aria-label="Day" onValueChange={onDate} />
      <TimeField.Root locale="fr-CA" aria-label="At" defaultValue={{ hour: 9, minute: 35, second: 0 }} />
    </div>
  ));
  $('[data-segment="day"]').focus();
  await press('24122026');
  expect(onDate).toHaveBeenLastCalledWith({ year: 2026, month: 12, day: 24 });
  $('[data-segment="day"]').focus();
  await userEvent.tab();
  expect(focused().dataset.segment).toBe('month');
  // Plain text puts the hour last here, "h 35 09", which nobody reads as a time.
  expect(names('At')).toEqual(['hour', 'minute']);
});
