import { effect, memo, signal, untrack } from '@brishstack/js';
import { createControllable } from '../internal/controllable.js';
import {
  addDays,
  addMonths,
  type CalendarDate,
  compareDates,
  dayOfWeek,
  daysInMonth,
  defaultLocale,
  firstDayOfWeek,
  toDate,
  today,
  toISODate,
  weekendDays,
} from '../internal/date.js';

export interface CalendarOptions {
  value?: (() => CalendarDate | null | undefined) | undefined;
  defaultValue?: CalendarDate | null | undefined;
  onValueChange?: ((value: CalendarDate) => void) | undefined;
  locale?: string | undefined;
  /** 0 is Sunday. By default the locale's. */
  firstDayOfWeek?: number | undefined;
  min?: CalendarDate | undefined;
  max?: CalendarDate | undefined;
  isDateUnavailable?: ((date: CalendarDate) => boolean) | undefined;
}

export type CalendarApi = ReturnType<typeof createCalendar>;

/** A month of days: which one is chosen, which has the focus, and so which month shows. */
export function createCalendar(options: CalendarOptions = {}) {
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
  const monthKey = memo(() => toISODate({ ...focused(), day: 1 }));
  const month = () => {
    const [year, number] = monthKey().split('-').map(Number) as [number, number];
    return { year, month: number };
  };
  const weekStart = () => options.firstDayOfWeek ?? firstDayOfWeek(locale());
  const column = (date: CalendarDate) => (dayOfWeek(date) - weekStart() + 7) % 7;
  const format = (date: CalendarDate, style: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale(), { ...style, timeZone: 'UTC', calendar: 'gregory' }).format(toDate(date));
  const outOfRange = (date: CalendarDate) => compareDates(date, clamp(date)) !== 0;

  return {
    value,
    focused,
    setFocused,
    month,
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
    showMonth: (offset: number) => setFocused(addMonths(untrack(focused), offset)),
    title: () => format({ ...month(), day: 1 }, { month: 'long', year: 'numeric' }),
    /** The weeks of the month, filled out with days of its neighbours. */
    weeks(): CalendarDate[][] {
      const first = { ...month(), day: 1 };
      const start = addDays(first, -column(first));
      const rows = Math.ceil((column(first) + daysInMonth(first.year, first.month)) / 7);
      return Array.from({ length: rows }, (_, week) =>
        Array.from({ length: 7 }, (_, day) => addDays(start, week * 7 + day)),
      );
    },
    weekdays() {
      // 2023-01-01 was a Sunday.
      return Array.from({ length: 7 }, (_, i) => {
        const date = { year: 2023, month: 1, day: 1 + ((weekStart() + i) % 7) };
        return { short: format(date, { weekday: 'short' }), long: format(date, { weekday: 'long' }) };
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
      if (event.key === 'PageDown') return addMonths(date, event.shiftKey ? 12 : 1);
      if (event.key === 'PageUp') return addMonths(date, event.shiftKey ? -12 : -1);
      return;
    },
  };
}
