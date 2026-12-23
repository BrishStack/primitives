import { addDays, type CalendarDate, compareDates, toDate, toISODate } from './date.js';
import { warn } from './warn.js';

/**
 * How one calendar divides the days into months and years. A date is always held as a Gregorian
 * `CalendarDate`; a system only says what that day is called.
 */
export interface CalendarSystem {
  /** `Intl`'s name for the order its parts are written in. */
  order: string;
  /** The number of its year, as typed. */
  year: (date: CalendarDate) => number;
  /** Day of its month, from 1. */
  day: (date: CalendarDate) => number;
  /** Which month of its year. The same name comes round each year. */
  month: (date: CalendarDate) => string;
  format: (date: CalendarDate, style: Intl.DateTimeFormatOptions, locale: string) => string;
}

const intlFormat = (calendar: string) => (date: CalendarDate, style: Intl.DateTimeFormatOptions, locale: string) =>
  new Intl.DateTimeFormat(locale, { ...style, timeZone: 'UTC', calendar }).format(toDate(date));

const gregory: CalendarSystem = {
  order: 'gregory',
  year: (date) => date.year,
  day: (date) => date.day,
  month: (date) => String(date.month),
  format: intlFormat('gregory'),
};

/** One of the calendars `Intl` knows, or undefined where this browser does not. */
function intl(calendar: string): CalendarSystem | undefined {
  let parts: Intl.DateTimeFormat;
  try {
    parts = new Intl.DateTimeFormat('en-US', {
      calendar,
      numberingSystem: 'latn',
      timeZone: 'UTC',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    });
  } catch {
    return;
  }
  // An unknown name is ignored, not refused.
  if (parts.resolvedOptions().calendar === 'gregory') return;
  const part = (date: CalendarDate, ...types: string[]) =>
    parts.formatToParts(toDate(date)).find((p) => types.includes(p.type))?.value as string;
  return {
    order: calendar,
    // The Chinese calendars name their years, and give the Gregorian one they mostly fall in.
    year: (date) => Number.parseInt(part(date, 'relatedYear', 'year'), 10),
    day: (date) => Number.parseInt(part(date, 'day'), 10),
    month: (date) => part(date, 'month'),
    format: intlFormat(calendar),
  };
}

const BANGLA_MONTHS = 'বৈশাখ জ্যৈষ্ঠ আষাঢ় শ্রাবণ ভাদ্র আশ্বিন কার্তিক অগ্রহায়ণ পৌষ মাঘ ফাল্গুন চৈত্র'.split(' ');

/**
 * Bangladesh's calendar as revised in 2019: the year begins on 14 April, six months of 31 days are
 * followed by six of 30, and Falgun has 29 unless its February is a leap one.
 */
function bangla(date: CalendarDate): { year: number; month: number; day: number } {
  const start = compareDates(date, { year: date.year, month: 4, day: 14 }) < 0 ? date.year - 1 : date.year;
  let day = Math.round((toDate(date).getTime() - toDate({ year: start, month: 4, day: 14 }).getTime()) / 864e5);
  const february = start + 1;
  const falgun = february % 4 === 0 && (february % 100 !== 0 || february % 400 === 0) ? 30 : 29;
  const lengths = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, falgun, 30];
  let month = 0;
  while (day >= (lengths[month] as number)) day -= lengths[month++] as number;
  return { year: start - 593, month, day: day + 1 };
}

const banglaSystem: CalendarSystem = {
  order: 'gregory',
  year: (date) => bangla(date).year,
  day: (date) => bangla(date).day,
  month: (date) => String(bangla(date).month),
  // The month names are the calendar's own, in every locale; digits and weekdays follow the locale.
  format(date, style, locale) {
    const at = bangla(date);
    const number = new Intl.NumberFormat(locale, { useGrouping: false });
    const all = style.dateStyle !== undefined;
    const text = [
      (all || style.day) && number.format(at.day),
      (all || style.month) && BANGLA_MONTHS[at.month],
      (all || style.year) && number.format(at.year),
    ]
      .filter(Boolean)
      .join(' ');
    const weekday =
      style.weekday || style.dateStyle === 'full'
        ? gregory.format(date, { weekday: style.weekday ?? 'long' }, locale)
        : '';
    return [weekday, text].filter(Boolean).join(', ');
  },
};

const known = new Map<string, CalendarSystem>([
  ['gregory', gregory],
  ['bangla-bd', banglaSystem],
]);

/** By `Intl`'s name for it (`'persian'`, `'islamic-umalqura'`, …) or `'bangla-bd'`. */
export function calendarSystem(name = 'gregory'): CalendarSystem {
  let system = known.get(name);
  if (!system) {
    system = intl(name);
    warn(!system, `this browser has no "${name}" calendar, so the Gregorian one is shown.`);
    system ??= gregory;
    known.set(name, system);
  }
  return system;
}

export const startOfMonth = (system: CalendarSystem, date: CalendarDate): CalendarDate =>
  addDays(date, 1 - system.day(date));

/** Counted, not looked up, so it holds for lunar months and for a month of five days alike. */
export function monthLength(system: CalendarSystem, date: CalendarDate): number {
  const start = startOfMonth(system, date);
  let length = 1;
  while (system.day(addDays(start, length)) !== 1) length++;
  return length;
}

export const sameMonth = (system: CalendarSystem, a: CalendarDate, b: CalendarDate): boolean =>
  toISODate(startOfMonth(system, a)) === toISODate(startOfMonth(system, b));

/** The same day in another month, or that month's last day if it is shorter. */
export function shiftMonths(system: CalendarSystem, date: CalendarDate, months: number): CalendarDate {
  let start = startOfMonth(system, date);
  for (let i = 0; i < Math.abs(months); i++) {
    start = months > 0 ? addDays(start, monthLength(system, start)) : startOfMonth(system, addDays(start, -1));
  }
  return addDays(start, Math.min(system.day(date), monthLength(system, start)) - 1);
}

/** The same month of another year, which is 12 or 13 months away. */
export function shiftYear(system: CalendarSystem, date: CalendarDate, by: 1 | -1): CalendarDate {
  for (const months of [12, 13, 11]) {
    const found = shiftMonths(system, date, by * months);
    if (system.month(found) === system.month(date)) return found;
  }
  return shiftMonths(system, date, by * 12);
}

/** The first day of each month of the year `date` is in. */
function monthsAround(system: CalendarSystem, date: CalendarDate): CalendarDate[] {
  const year = system.year(date);
  let first = startOfMonth(system, date);
  // No calendar here has more than 13 months, which also bounds a year `Intl` numbers oddly.
  for (let i = 0; i < 13; i++) {
    const before = startOfMonth(system, addDays(first, -1));
    if (system.year(before) !== year) break;
    first = before;
  }
  const months = [first];
  while (months.length < 13) {
    const next = addDays(first, monthLength(system, first));
    if (system.year(next) !== year) break;
    months.push(next);
    first = next;
  }
  return months;
}

const years = new WeakMap<CalendarSystem, Map<number, CalendarDate[] | undefined>>();

/** The first day of each month of a year, or undefined for a year that cannot be found. */
export function monthsOfYear(system: CalendarSystem, year: number): CalendarDate[] | undefined {
  let known = years.get(system);
  if (!known) years.set(system, (known = new Map()));
  if (known.has(year)) return known.get(year);
  // Close in on the year: by lunar years while far off, which undershoots, then by half a year,
  // which cannot step over one.
  let date: CalendarDate = { year: 2000, month: 7, day: 1 };
  let months: CalendarDate[] | undefined;
  for (let i = 0; i < 40 && !months; i++) {
    const off = year - system.year(date);
    if (off === 0) months = monthsAround(system, date);
    else date = addDays(date, off * (Math.abs(off) > 1 ? 354 : 175));
  }
  known.set(year, months);
  return months;
}
