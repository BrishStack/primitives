import { expect, test } from 'vitest';
import { createCalendar } from '../src/components/calendar/create-calendar.js';
import { type CalendarDate, parseDate, toISODate } from '../src/internal/date.js';

const on = (calendar: string, iso: string, locale = 'en-US') =>
  createCalendar({ calendar, locale, defaultValue: parseDate(iso) as CalendarDate });
const full = (locale: string, iso: string) => {
  const api = on('bangla-bd', iso, locale);
  return api.format(parseDate(iso) as CalendarDate, { day: 'numeric', month: 'long', year: 'numeric' });
};

test('the Bangla calendar puts the national days where Bangladesh does', () => {
  expect(full('bn-BD', '2026-04-14')).toBe('১ বৈশাখ ১৪৩৩');
  expect(full('bn-BD', '2026-12-16')).toBe('১ পৌষ ১৪৩৩');
  expect(full('bn-BD', '2027-02-21')).toBe('৮ ফাল্গুন ১৪৩৩');
  expect(full('bn-BD', '2027-03-26')).toBe('১২ চৈত্র ১৪৩৩');
  expect(full('bn-BD', '2027-04-13')).toBe('৩০ চৈত্র ১৪৩৩');
});

test('Falgun has a 30th day when February has a 29th', () => {
  expect(full('bn-BD', '2028-03-14')).toBe('৩০ ফাল্গুন ১৪৩৪');
  expect(full('bn-BD', '2028-03-15')).toBe('১ চৈত্র ১৪৩৪');
  expect(full('bn-BD', '2027-03-15')).toBe('১ চৈত্র ১৪৩৩');
});

test('a month starts and ends where its own calendar says', () => {
  const persian = on('persian', '2026-12-23', 'fa-IR');
  expect(toISODate(persian.month())).toBe('2026-12-22');
  expect(persian.day(persian.month())).toBe(1);
  expect(persian.title()).toContain('۱۴۰۵');
  persian.showMonth(1);
  expect(toISODate(persian.month())).toBe('2027-01-21');

  // Coptic's thirteenth month is five days long.
  const coptic = on('coptic', '2026-09-11');
  coptic.showMonth(-1);
  expect(toISODate(coptic.month())).toBe('2026-09-06');
  expect(coptic.weeks().flat().filter(coptic.inMonth)).toHaveLength(5);
});

test('a year is that calendar’s year, thirteen months or not', () => {
  const hebrew = on('hebrew', '2026-09-12');
  const key = (shiftKey: boolean, name: string) => ({ key: name, shiftKey }) as KeyboardEvent;
  expect(toISODate(hebrew.keyTarget(key(true, 'PageDown'), false) as CalendarDate)).toBe('2027-10-02');
  hebrew.setFocused(parseDate('2027-10-02') as CalendarDate);
  expect(toISODate(hebrew.keyTarget(key(true, 'PageUp'), false) as CalendarDate)).toBe('2026-09-12');
});

test('Thai years are Buddhist years, and Gregorian stays the default', () => {
  expect(on('buddhist', '2026-12-23', 'th-TH').title()).toContain('2569');
  expect(createCalendar({ locale: 'th-TH', defaultValue: parseDate('2026-12-23') as CalendarDate }).title()).toContain(
    '2026',
  );
});

test('a calendar that is not known falls back to Gregorian', () => {
  for (const name of ['bangla', 'klingon']) {
    expect(toISODate(on(name, '2026-12-23').month())).toBe('2026-12-01');
  }
});

test('a language without short names of days gets letters, so that seven fit in a row', () => {
  const names = (locale: string) => createCalendar({ locale, firstDayOfWeek: 0 }).weekdays();
  expect(names('ar-EG')[1]).toEqual({ short: 'ن', long: 'الاثنين' });
  expect(names('fa-IR').every(({ short }) => short.length <= 2)).toBe(true);
  expect(names('en-GB')[1]).toEqual({ short: 'Mon', long: 'Monday' });
});
