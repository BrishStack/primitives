import { signal, untrack } from '@brishstack/signals';
import { createControllable } from '../../internal/controllable.js';
import { addDays, type CalendarDate, compareDates } from '../../internal/date.js';
import { calendarProps } from './calendar-props.js';
import { type CalendarOptions, createDays } from './create-calendar.js';

/** Two days, the first one first. They may be the same day. */
export interface DateRange {
  start: CalendarDate;
  end: CalendarDate;
}

export type RangeCalendarOptions = Omit<CalendarOptions, 'value' | 'defaultValue' | 'onValueChange'> & {
  value?: (() => DateRange | null | undefined) | undefined;
  defaultValue?: DateRange | null | undefined;
  /** Runs when both days are chosen. */
  onValueChange?: ((value: DateRange) => void) | undefined;
};

/** Where a day is in the range; `only` is a range of one day, or the first of two while the second is awaited. */
export type RangePlace = 'start' | 'middle' | 'end' | 'only';

export type RangeCalendarApi = ReturnType<typeof createRangeCalendar>;

/** A month of days to choose two from: the first and the last of a range. */
export function createRangeCalendar(options: RangeCalendarOptions = {}) {
  const [range, setRange] = createControllable<DateRange | null>({
    value: () => options.value?.(),
    defaultValue: options.defaultValue ?? null,
    onChange: (next) => next && options.onValueChange?.(next),
  });
  const calendar = createDays({
    defaultValue: untrack(range)?.start,
    isDateUnavailable: (date) => Boolean(options.isDateUnavailable?.(date)),
    get locale() {
      return options.locale;
    },
    get calendar() {
      return options.calendar;
    },
    get firstDayOfWeek() {
      return options.firstDayOfWeek;
    },
    get min() {
      return options.min;
    },
    get max() {
      return options.max;
    },
  });
  // The first day chosen, while the second is awaited, and the day the pointer is on.
  const [first, setFirst] = signal<CalendarDate | undefined>(undefined);
  const [pointed, setPointed] = signal<CalendarDate | undefined>(undefined);
  const between = (a: CalendarDate, b: CalendarDate): DateRange =>
    compareDates(a, b) <= 0 ? { start: a, end: b } : { start: b, end: a };
  const shown = () => {
    const from = first();
    return from ? between(from, pointed() ?? calendar.focused()) : range();
  };
  const broken = ({ start, end }: DateRange) => {
    if (!options.isDateUnavailable) return false;
    for (let day = start; compareDates(day, end) <= 0; day = addDays(day, 1)) {
      if (calendar.unavailable(day)) return true;
    }
    return false;
  };
  const days = {
    ...calendar,
    range,
    /** Shows the range up to this day while the second one is awaited; `undefined` goes back to the focused day. */
    point: setPointed,
    place(date: CalendarDate): RangePlace | undefined {
      const days = shown();
      if (!days) return;
      const [after, before] = [compareDates(date, days.start), compareDates(date, days.end)];
      if (after < 0 || before > 0) return;
      if (after === 0) return before === 0 ? 'only' : 'start';
      return before === 0 ? 'end' : 'middle';
    },
    /** Takes a day: the first, or the second, which completes the range. */
    select(date: CalendarDate) {
      if (!calendar.select(date)) return false;
      const from = untrack(first);
      setPointed(undefined);
      // A range over a day that cannot be chosen starts again from this one.
      if (!from || broken(between(from, date))) {
        setFirst(date);
      } else {
        setFirst(undefined);
        setRange(between(from, date));
      }
      return true;
    },
  };
  return { ...days, ...calendarProps({ ...days, chosen: (date) => days.place(date) !== undefined }) };
}
