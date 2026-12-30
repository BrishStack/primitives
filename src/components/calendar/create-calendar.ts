import { effect, memo, signal, untrack } from '@brishstack/signals';
import { calendarProps } from './calendar-props.js';
import { createControllable } from '../../internal/controllable.js';
import {
  calendarSystem,
  monthLength,
  sameMonth,
  shiftMonths,
  shiftYear,
  startOfMonth,
} from '../../internal/calendar-system.js';
import {
  addDays,
  type CalendarDate,
  compareDates,
  dayOfWeek,
  defaultLocale,
  firstDayOfWeek,
  today,
  toISODate,
  weekendDays,
} from '../../internal/date.js';

export interface CalendarOptions {
  value?: (() => CalendarDate | null | undefined) | undefined;
  defaultValue?: CalendarDate | null | undefined;
  onValueChange?: ((value: CalendarDate) => void) | undefined;
  locale?: string | undefined;
  /**
   * The calendar shown: `'gregory'` (default), one `Intl` knows (`'persian'`, `'islamic-umalqura'`,
   * `'buddhist'`, …) or `'bangla-bd'`. Dates in and out are Gregorian whichever it is.
   */
  calendar?: string | undefined;
  /** 0 is Sunday. By default the locale's. */
  firstDayOfWeek?: number | undefined;
  min?: CalendarDate | undefined;
  max?: CalendarDate | undefined;
  isDateUnavailable?: ((date: CalendarDate) => boolean) | undefined;
}

export type Days = ReturnType<typeof createDays>;
export type CalendarApi = ReturnType<typeof createCalendar>;

/** The state of a calendar, without the props of its parts. */
export function createDays(options: CalendarOptions = {}) {
  const locale = () => options.locale ?? defaultLocale();
  const [value, setValue] = createControllable<CalendarDate | null>({
    value: () => options.value?.(),
    defaultValue: options.defaultValue ?? null,
    onChange: (next) => next && options.onValueChange?.(next),
  });
  const clamp = (date: CalendarDate): CalendarDate => {
    if (options.min && compareDates(date, options.min) < 0) return options.min;
    if (options.max && compareDates(date, options.max) > 0) return options.max;
    return date;
  };
  const [focused, setRaw] = signal<CalendarDate>(untrack(() => value() ?? clamp(today())));
  const setFocused = (date: CalendarDate) => setRaw(clamp(date));
  effect(() => {
    const chosen = value();
    if (chosen) setRaw(chosen);
  });
  const system = () => calendarSystem(options.calendar);
  const monthKey = memo(() => toISODate(startOfMonth(system(), focused())));
  /** The first day of the month shown, as a Gregorian date. */
  const month = (): CalendarDate => {
    const [year, number, day] = monthKey().split('-').map(Number) as [number, number, number];
    return { year, month: number, day };
  };
  const weekStart = () => options.firstDayOfWeek ?? firstDayOfWeek(locale());
  const column = (date: CalendarDate) => (dayOfWeek(date) - weekStart() + 7) % 7;
  const format = (date: CalendarDate, style: Intl.DateTimeFormatOptions) => system().format(date, style, locale());
  const outOfRange = (date: CalendarDate) => compareDates(date, clamp(date)) !== 0;

  return {
    value,
    focused,
    setFocused,
    month,
    /** A date's day of the month, in the calendar shown. */
    day: (date: CalendarDate) => system().day(date),
    /** Whether a date belongs to the month shown, not to a neighbour that fills out its weeks. */
    inMonth: (date: CalendarDate) => sameMonth(system(), date, month()),
    locale,
    format,
    outOfRange,
    unavailable: (date: CalendarDate) => outOfRange(date) || Boolean(options.isDateUnavailable?.(date)),
    weekend: (date: CalendarDate) => weekendDays(locale()).includes(dayOfWeek(date)),
    select(date: CalendarDate) {
      if (outOfRange(date) || options.isDateUnavailable?.(date)) return false;
      setFocused(date);
      setValue(date);
      return true;
    },
    showMonth: (offset: number) => setFocused(shiftMonths(system(), untrack(focused), offset)),
    title: () => format(month(), { month: 'long', year: 'numeric' }),
    /** The weeks of the month, filled out with days of its neighbours. */
    weeks(): CalendarDate[][] {
      const first = month();
      const start = addDays(first, -column(first));
      const rows = Math.ceil((column(first) + monthLength(system(), first)) / 7);
      return Array.from({ length: rows }, (_, week) =>
        Array.from({ length: 7 }, (_, day) => addDays(start, week * 7 + day)),
      );
    },
    weekdays() {
      // 2023-01-01 was a Sunday.
      return Array.from({ length: 7 }, (_, i) => {
        const date = { year: 2023, month: 1, day: 1 + ((weekStart() + i) % 7) };
        const [short, long] = (['short', 'long'] as const).map((weekday) => format(date, { weekday })) as [
          string,
          string,
        ];
        // Arabic and Persian have no short names: seven whole words do not fit in a row.
        return { short: short === long ? format(date, { weekday: 'narrow' }) : short, long };
      });
    },
    /** Where a key moves the focus from the focused day, or undefined if it is not a calendar key. */
    keyTarget(event: KeyboardEvent, rtl: boolean): CalendarDate | undefined {
      const date = untrack(focused);
      const forth = rtl ? -1 : 1;
      if (event.key === 'ArrowRight') return addDays(date, forth);
      if (event.key === 'ArrowLeft') return addDays(date, -forth);
      if (event.key === 'ArrowDown') return addDays(date, 7);
      if (event.key === 'ArrowUp') return addDays(date, -7);
      if (event.key === 'Home') return addDays(date, -column(date));
      if (event.key === 'End') return addDays(date, 6 - column(date));
      if (event.key === 'PageDown' || event.key === 'PageUp') {
        const by = event.key === 'PageDown' ? 1 : -1;
        return event.shiftKey ? shiftYear(system(), date, by) : shiftMonths(system(), date, by);
      }
      return;
    },
  };
}

/** A month of days: which one is chosen, which has the focus, and so which month shows. */
export function createCalendar(options: CalendarOptions = {}) {
  const days = createDays(options);
  const chosen = (date: CalendarDate) => {
    const value = days.value();
    return value !== null && compareDates(value, date) === 0;
  };
  return { ...days, ...calendarProps({ ...days, chosen }) };
}
