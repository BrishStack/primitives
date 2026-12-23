import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Calendar } from '../../src/calendar/index.js';
import { DatePicker } from '../../src/date-picker/index.js';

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
const inside = () => document.querySelectorAll('[data-date]:not([data-outside])');

test('a Bangla month, in Bangla, gives back a Gregorian date', async () => {
  const chosen = vi.fn();
  mount(() => (
    <Calendar.Root
      calendar="bangla-bd"
      locale="bn-BD-u-nu-beng"
      defaultValue={{ year: 2026, month: 12, day: 23 }}
      onValueChange={chosen}
    >
      <Calendar.Heading data-title="" />
      <Calendar.Next aria-label="next" />
      <Calendar.Grid />
    </Calendar.Root>
  ));
  expect($('[data-title]').textContent).toBe('পৌষ ১৪৩৩');
  expect($('[data-date="2026-12-23"]').textContent).toBe('৮');
  expect($('[data-date="2026-12-23"]').getAttribute('aria-label')).toBe('বুধবার, ৮ পৌষ ১৪৩৩');
  expect(inside()).toHaveLength(30);
  $('[data-date="2026-12-23"]').focus();
  await userEvent.keyboard('{PageDown}');
  await vi.waitFor(() => expect($('[data-title]').textContent).toBe('মাঘ ১৪৩৩'));
  await userEvent.keyboard('{Enter}');
  expect(chosen).toHaveBeenLastCalledWith({ year: 2027, month: 1, day: 22 });
  await userEvent.click($('[aria-label="next"]'));
  expect($('[data-title]').textContent).toBe('ফাল্গুন ১৪৩৩');
});

test('a date picker shows its calendar in the calendar it is given', async () => {
  mount(() => (
    <DatePicker.Root calendar="persian" locale="fa-IR" defaultValue={{ year: 2026, month: 12, day: 23 }}>
      <DatePicker.Trigger>open</DatePicker.Trigger>
      <DatePicker.Content aria-label="pick">
        <DatePicker.Calendar>
          <Calendar.Heading data-title="" />
          <Calendar.Grid />
        </DatePicker.Calendar>
      </DatePicker.Content>
    </DatePicker.Root>
  ));
  await userEvent.click($('button'));
  await vi.waitFor(() => expect(document.activeElement?.textContent).toBe('۲'));
  expect($('[data-title]').textContent).toContain('۱۴۰۵');
  expect(inside()).toHaveLength(30);
});
