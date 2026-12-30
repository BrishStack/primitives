import { createRoot, signal } from '@brishstack/signals';
import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { Calendar } from '../src/libraries/brishstack/calendar/index.js';
import { createDateField, DateField } from '../src/libraries/brishstack/date-field/index.js';
import { createDatePicker, DatePicker } from '../src/libraries/brishstack/date-picker/index.js';
import { calendarSystem, shiftMonths } from '../src/internal/calendar-system.js';
import {
  addDays,
  type CalendarDate,
  compareDates,
  dayOfWeek,
  firstDayOfWeek,
  parseDate,
  toISODate,
} from '../src/internal/date.js';
import { createTimeField, TimeField, type TimeValue } from '../src/libraries/brishstack/time-field/index.js';

let host: HTMLElement;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  dispose = undefined;
  document.body.textContent = '';
});
const mount = (view: () => unknown) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
};
const all = (s: string) => [...document.querySelectorAll<HTMLElement>(s)];
const $ = (s: string) => document.querySelector(s) as HTMLElement;
const key = (el: Element, name: string, more: KeyboardEventInit = {}) =>
  el.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...more }));
const type = (el: HTMLElement, text: string) => {
  for (const data of text) el.dispatchEvent(new InputEvent('input', { data, inputType: 'insertText', bubbles: true }));
};
const tick = () => new Promise((resolve) => setTimeout(resolve));
const date = (year: number, month: number, day: number): CalendarDate => ({ year, month, day });

test('date arithmetic crosses months, years and leap days', () => {
  expect(addDays(date(2028, 2, 28), 1)).toEqual(date(2028, 2, 29));
  expect(addDays(date(2026, 12, 31), 1)).toEqual(date(2027, 1, 1));
  expect(shiftMonths(calendarSystem(), date(2027, 1, 31), 1)).toEqual(date(2027, 2, 28));
  expect(shiftMonths(calendarSystem(), date(2027, 1, 15), -1)).toEqual(date(2026, 12, 15));
  expect(dayOfWeek(date(2026, 12, 23))).toBe(3);
  expect(compareDates(date(2026, 1, 2), date(2026, 1, 1))).toBeGreaterThan(0);
  expect(toISODate(date(99, 3, 4))).toBe('0099-03-04');
  expect(parseDate('2026-12-23')).toEqual(date(2026, 12, 23));
  expect(parseDate('2026-02-30')).toBeUndefined();
  expect(parseDate('nope')).toBeUndefined();
  expect(firstDayOfWeek('en-US')).toBe(0);
  expect(firstDayOfWeek('en-GB')).toBe(1);
});

const day = (iso: string) => $(`[data-date="${iso}"]`);
const Cal = (props: Record<string, unknown>) => (
  <Calendar.Root locale="en-US" defaultValue={date(2026, 12, 23)} {...props}>
    <Calendar.Previous aria-label="Previous month">‹</Calendar.Previous>
    <Calendar.Heading />
    <Calendar.Next aria-label="Next month">›</Calendar.Next>
    <Calendar.Grid />
  </Calendar.Root>
);

test('a calendar is a grid of one month with the selected day as its tab stop', () => {
  mount(() => <Cal />);
  const grid = $('[role="grid"]');
  expect($(`#${grid.getAttribute('aria-labelledby')}`).textContent).toBe('December 2026');
  expect(all('th').map((th) => th.getAttribute('abbr'))[0]).toBe('Sunday');
  expect(all('tbody tr')).toHaveLength(5);
  expect(all('button[data-date][tabindex="0"]').map((b) => b.dataset.date)).toEqual(['2026-12-23']);
  expect(day('2026-12-23').closest('td')?.getAttribute('aria-selected')).toBe('true');
  expect(day('2026-12-23').getAttribute('aria-label')).toBe('Wednesday, December 23, 2026');
  expect(day('2026-11-29').hasAttribute('data-outside')).toBe(true);
});

test('calendar keys move by day, week, month and year, across months', async () => {
  mount(() => <Cal />);
  const press = async (name: string, more?: KeyboardEventInit) => {
    key(document.activeElement as Element, name, more);
    await tick();
    return (document.activeElement as HTMLElement).dataset.date;
  };
  day('2026-12-23').focus();
  expect(await press('ArrowRight')).toBe('2026-12-24');
  expect(await press('ArrowDown')).toBe('2026-12-31');
  expect(await press('ArrowDown')).toBe('2027-01-07');
  expect($('[aria-live="polite"]').textContent).toBe('January 2027');
  expect(await press('ArrowUp')).toBe('2026-12-31');
  expect(await press('ArrowLeft')).toBe('2026-12-30');
  expect(await press('Home')).toBe('2026-12-27');
  expect(await press('End')).toBe('2027-01-02');
  expect(await press('PageDown')).toBe('2027-02-02');
  expect(await press('PageUp', { shiftKey: true })).toBe('2026-02-02');
});

test('choosing a day reports it; days out of range or unavailable do not', () => {
  const onValueChange = vi.fn();
  mount(() => (
    <Cal
      onValueChange={onValueChange}
      min={date(2026, 12, 10)}
      max={date(2026, 12, 28)}
      isDateUnavailable={(d: CalendarDate) => d.day === 25}
    />
  ));
  day('2026-12-24').click();
  expect(onValueChange).toHaveBeenLastCalledWith(date(2026, 12, 24));
  for (const iso of ['2026-12-09', '2026-12-29', '2026-12-25']) {
    expect(day(iso).getAttribute('aria-disabled')).toBe('true');
    day(iso).click();
  }
  expect(onValueChange).toHaveBeenCalledTimes(1);
  // Nothing to show on either side of a range inside one month.
  expect(($('button[aria-label="Next month"]') as HTMLButtonElement).getAttribute('aria-disabled')).toBe('true');
  expect(($('button[aria-label="Previous month"]') as HTMLButtonElement).getAttribute('aria-disabled')).toBe('true');
});

const segment = (name: string) => $(`[data-segment="${name}"]`) as HTMLInputElement;

test('a date field has one spinbutton per part, in the locale order, named by Intl', () => {
  mount(() => <DateField.Root locale="en-GB" aria-label="Born" />);
  expect(all('[role="spinbutton"]').map((s) => s.dataset.segment)).toEqual(['day', 'month', 'year']);
  expect(segment('month').getAttribute('aria-label')).toBe('month');
  expect($('[role="group"]').getAttribute('aria-label')).toBe('Born');
});

test('typing fills the parts, moves on, and reports a whole date once', () => {
  const onValueChange = vi.fn();
  mount(() => <DateField.Root locale="en-US" onValueChange={onValueChange} name="born" />);
  segment('month').focus();
  type(segment('month'), '2');
  expect(document.activeElement).toBe(segment('day'));
  type(segment('day'), '15');
  expect(document.activeElement).toBe(segment('year'));
  expect(onValueChange).not.toHaveBeenCalled();
  type(segment('year'), '1990');
  expect(onValueChange).toHaveBeenCalledTimes(1);
  expect(onValueChange).toHaveBeenLastCalledWith(date(1990, 2, 15));
  expect(($('input[type="hidden"]') as HTMLInputElement).value).toBe('1990-02-15');
  expect([segment('month').value, segment('day').value, segment('year').value]).toEqual(['02', '15', '1990']);
});

test('arrows step and wrap, Backspace empties, and the day fits the month', () => {
  const onValueChange = vi.fn();
  mount(() => <DateField.Root locale="en-US" defaultValue={date(2027, 1, 31)} onValueChange={onValueChange} />);
  const month = segment('month');
  month.focus();
  key(month, 'ArrowUp');
  expect(onValueChange).toHaveBeenLastCalledWith(date(2027, 2, 28));
  key(month, 'ArrowDown');
  key(month, 'ArrowDown');
  expect(month.getAttribute('aria-valuenow')).toBe('12');
  expect(month.getAttribute('aria-valuetext')).toBe('December');
  key(month, 'ArrowRight');
  expect(document.activeElement).toBe(segment('day'));
  key(segment('day'), 'Backspace');
  expect(segment('day').value).toBe('');
  expect(onValueChange).toHaveBeenLastCalledWith(null);
});

test('a date field reads and writes Bangla digits, and follows a controlled value', () => {
  const [value, setValue] = signal<CalendarDate | null>(date(2026, 12, 5));
  mount(() => <DateField.Root locale="bn-BD" value={value()} onValueChange={setValue} />);
  expect(segment('day').value).toBe('০৫');
  segment('day').focus();
  type(segment('day'), '১২');
  expect(value()).toEqual(date(2026, 12, 12));
  setValue(null);
  expect(segment('day').value).toBe('');
});

test('a time field has AM and PM in a 12-hour locale', () => {
  const onValueChange = vi.fn();
  mount(() => <TimeField.Root locale="en-US" onValueChange={onValueChange} />);
  expect(all('[role="spinbutton"]').map((s) => s.dataset.segment)).toEqual(['hour', 'minute', 'dayPeriod']);
  segment('hour').focus();
  type(segment('hour'), '9');
  type(segment('minute'), '30');
  type(segment('dayPeriod'), 'p');
  expect(onValueChange).toHaveBeenLastCalledWith({ hour: 21, minute: 30, second: 0 });
  key(segment('dayPeriod'), 'ArrowUp');
  expect(onValueChange).toHaveBeenLastCalledWith({ hour: 9, minute: 30, second: 0 });
});

test('a 24-hour time field with seconds', () => {
  const [value, setValue] = signal<TimeValue | null>({ hour: 23, minute: 59, second: 30 });
  mount(() => <TimeField.Root locale="en-GB" showSeconds value={value()} onValueChange={setValue} />);
  expect(all('[role="spinbutton"]').map((s) => s.dataset.segment)).toEqual(['hour', 'minute', 'second']);
  key(segment('hour'), 'ArrowUp');
  expect(value()).toEqual({ hour: 0, minute: 59, second: 30 });
});

test('a date picker keeps field and calendar in step and closes on choosing', async () => {
  const onValueChange = vi.fn();
  mount(() => (
    <DatePicker.Root locale="en-US" defaultValue={date(2026, 12, 23)} onValueChange={onValueChange}>
      <DatePicker.Field aria-label="Due" />
      <DatePicker.Trigger aria-label="Choose date">▾</DatePicker.Trigger>
      <DatePicker.Content aria-label="Due date">
        <DatePicker.Calendar>
          <Calendar.Heading />
          <Calendar.Grid />
        </DatePicker.Calendar>
      </DatePicker.Content>
    </DatePicker.Root>
  ));
  $('button[aria-label="Choose date"]').click();
  await tick();
  expect((document.activeElement as HTMLElement).dataset.date).toBe('2026-12-23');
  day('2026-12-30').click();
  await tick();
  expect(onValueChange).toHaveBeenLastCalledWith(date(2026, 12, 30));
  expect(segment('day').value).toBe('30');
  expect($('[role="dialog"]')).toBeNull();
});

test('the field and picker state work without the parts', () => {
  const onDate = vi.fn();
  createRoot((done) => {
    const field = createDateField({ locale: 'en-US', onValueChange: onDate });
    const spins = field.items.filter((item) => typeof item !== 'string');
    for (const [i, number] of [3, 4, 2027].entries()) spins[i]?.set(number);
    expect(onDate).toHaveBeenLastCalledWith(date(2027, 3, 4));
    const time = createTimeField({ locale: 'en-GB' });
    for (const item of time.items) if (typeof item !== 'string') item.set(7);
    expect(time.value()).toEqual({ hour: 7, minute: 7, second: 0 });
    const picker = createDatePicker({ defaultValue: date(2027, 1, 1) });
    picker.setOpen(true);
    picker.select(date(2027, 1, 2));
    expect([picker.value(), picker.open()]).toEqual([date(2027, 1, 2), false]);
    done();
  });
});
