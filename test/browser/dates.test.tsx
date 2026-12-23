import { render } from '@brishstack/web';
import axe from 'axe-core';
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Calendar } from '../../src/calendar/index.js';
import { DateField } from '../../src/date-field/index.js';
import { DatePicker } from '../../src/date-picker/index.js';
import { TimeField } from '../../src/time-field/index.js';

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
