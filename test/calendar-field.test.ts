import { expect, test, vi } from 'vitest';
import { createDateField, type DateFieldOptions } from '../src/components/date-field/create-date-field.js';
import type { CalendarDate } from '../src/internal/date.js';
import type { Segment } from '../src/internal/segments.js';

const date = (year: number, month: number, day: number): CalendarDate => ({ year, month, day });
const field = (options: DateFieldOptions) => {
  const api = createDateField({ locale: 'en-US', ...options });
  const parts = api.items.filter((item): item is Segment => typeof item !== 'string');
  const part = (type: string) => parts.find((p) => p.type === type) as Segment;
  const shown = () => ['year', 'month', 'day'].map((type) => part(type).value());
  return { api, part, shown, order: parts.map((p) => p.type) };
};
const type = (f: ReturnType<typeof field>, year: number, month: number, day: number) => {
  f.part('month').set(month);
  f.part('day').set(day);
  f.part('year').set(year);
};

test.each([
  ['persian', [1405, 10, 2]],
  ['buddhist', [2569, 12, 23]],
  ['bangla-bd', [1433, 9, 8]],
  ['hebrew', [5787, 4, 13]],
  ['islamic-umalqura', [1448, 7, 14]],
])('a %s field shows its own numbers for a date, and gives the date back', (calendar, numbers) => {
  expect(field({ calendar, defaultValue: date(2026, 12, 23) }).shown()).toEqual(numbers);

  const onValueChange = vi.fn();
  const empty = field({ calendar, onValueChange });
  type(empty, ...(numbers as [number, number, number]));
  expect(onValueChange).toHaveBeenLastCalledWith(date(2026, 12, 23));
});

test('a month is as long as that calendar says', () => {
  const onValueChange = vi.fn();
  // Esfand has 30 days in 1403 and 29 in 1404.
  const persian = field({ calendar: 'persian', onValueChange });
  type(persian, 1403, 12, 30);
  expect(onValueChange).toHaveBeenLastCalledWith(date(2025, 3, 20));
  persian.part('year').set(1404);
  expect(persian.shown()).toEqual([1404, 12, 29]);

  const hebrew = field({ calendar: 'hebrew' });
  hebrew.part('year').set(5787);
  expect(hebrew.part('month').max()).toBe(13);
  hebrew.part('month').set(13);
  hebrew.part('year').set(5786);
  expect(hebrew.part('month').value()).toBe(12);

  // With no year yet, a leap day is still allowed.
  const bangla = field({ calendar: 'bangla-bd' });
  bangla.part('month').set(11);
  expect(bangla.part('day').max()).toBe(30);
});

test('months are named by the calendar, with no era among the parts', () => {
  const persian = field({ calendar: 'persian', defaultValue: date(2026, 12, 23) });
  expect(persian.part('month').text?.(10)).toBe('Dey');
  expect(persian.order).toEqual(['month', 'day', 'year']);
  expect(persian.api.items.at(-1)).toBeTypeOf('object');
});

test('a year that is half typed does not break the field', () => {
  for (const calendar of ['persian', 'hebrew', 'islamic-umalqura', 'buddhist']) {
    const f = field({ calendar, defaultValue: date(2026, 12, 23) });
    for (const year of [1, 14]) f.part('year').set(year, true);
    expect(f.part('day').max()).toBeGreaterThan(27);
  }
});

test('Japanese years belong to eras, so its field is typed in Gregorian years', () => {
  expect(field({ calendar: 'japanese', defaultValue: date(2026, 12, 23) }).shown()).toEqual([2026, 12, 23]);
});
