import { effect, signal, untrack } from '@brishstack/js';
import { createControllable } from '../internal/controllable.js';
import { type CalendarDate, daysInMonth, defaultLocale, toDate, today, toISODate } from '../internal/date.js';
import type { Segment } from '../internal/segments.js';

export interface DateFieldOptions {
  value?: (() => CalendarDate | null | undefined) | undefined;
  defaultValue?: CalendarDate | null | undefined;
  /** A whole date, or `null` once a part is emptied. */
  onValueChange?: ((value: CalendarDate | null) => void) | undefined;
  locale?: string | undefined;
  /** A whole date that may not be chosen: it is marked, and the value stays `null`. */
  isInvalid?: ((date: CalendarDate) => boolean) | undefined;
}

export type DateFieldApi = ReturnType<typeof createDateField>;

type Draft = Partial<CalendarDate>;
const whole = (d: Draft): d is CalendarDate => d.year !== undefined && d.month !== undefined && d.day !== undefined;

/** A date being typed part by part: the parts in the locale's order, and the whole once it is one. */
export function createDateField(options: DateFieldOptions = {}) {
  const locale = options.locale ?? defaultLocale();
  const [value, setValue] = createControllable<CalendarDate | null>({
    value: () => options.value?.(),
    defaultValue: options.defaultValue ?? null,
    onChange: (next) => options.onValueChange?.(next),
  });
  const [draft, setDraft] = signal<Draft>(untrack(value) ?? {});
  const sync = () => {
    const next = untrack(value);
    if (next) setDraft(next);
    else {
      const d = untrack(draft);
      if (whole(d) && !options.isInvalid?.(d)) setDraft({});
    }
  };
  effect(() => {
    value();
    sync();
  });
  const commit = () => {
    const d = untrack(draft);
    const next = whole(d) && !options.isInvalid?.(d) ? d : null;
    const current = untrack(value);
    if ((next && toISODate(next)) === (current && toISODate(current))) return;
    setValue(next);
    sync();
  };
  const maxDay = (d: Draft) => (d.month === undefined ? 31 : daysInMonth(d.year ?? 2000, d.month));
  const set = (part: keyof CalendarDate) => (number: number | undefined, partial?: boolean) => {
    const next: Draft = { ...untrack(draft), [part]: number };
    if (number === undefined) delete next[part];
    if (next.day !== undefined && !partial) next.day = Math.min(next.day, maxDay(next));
    setDraft(next);
    if (!partial) commit();
  };
  const monthName = new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC', calendar: 'gregory' });
  const segments: Record<string, Segment> = {
    year: {
      type: 'year',
      min: 1,
      max: () => 9999,
      digits: 4,
      page: 5,
      start: today().year,
      value: () => draft().year,
      set: set('year'),
    },
    month: {
      type: 'month',
      min: 1,
      max: () => 12,
      digits: 2,
      page: 3,
      value: () => draft().month,
      set: set('month'),
      text: (month) => monthName.format(toDate({ year: 2000, month, day: 1 })),
    },
    day: {
      type: 'day',
      min: 1,
      max: () => maxDay(draft()),
      digits: 2,
      page: 7,
      value: () => draft().day,
      set: set('day'),
    },
  };
  const items = new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'UTC',
    calendar: 'gregory',
  })
    .formatToParts(toDate({ year: 2000, month: 1, day: 2 }))
    .map((part) => segments[part.type] ?? part.value);
  const invalid = () => {
    const d = draft();
    return whole(d) && Boolean(options.isInvalid?.(d));
  };
  return { locale, value, items, commit, invalid };
}
