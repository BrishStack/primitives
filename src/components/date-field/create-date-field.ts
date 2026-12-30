import { effect, memo, signal, untrack } from '@brishstack/signals';
import { calendarSystem, monthLength, monthsOfYear } from '../../internal/calendar-system.js';
import { createControllable } from '../../internal/controllable.js';
import { addDays, type CalendarDate, defaultLocale, toDate, today, toISODate } from '../../internal/date.js';
import { createSegments, type Segment } from '../../internal/segments.js';

export interface DateFieldOptions {
  value?: (() => CalendarDate | null | undefined) | undefined;
  defaultValue?: CalendarDate | null | undefined;
  /** A whole date, or `null` once a part is emptied. */
  onValueChange?: ((value: CalendarDate | null) => void) | undefined;
  locale?: string | undefined;
  /** The calendar typed in, as `Calendar.Root` takes it. The value stays Gregorian. */
  calendar?: string | undefined;
  /** A whole date that may not be chosen: it is marked, and the value stays `null`. */
  isInvalid?: ((date: CalendarDate) => boolean) | undefined;
  disabled?: boolean | undefined;
  /** Names for the parts, in place of the locale's. */
  labels?: Partial<Record<'year' | 'month' | 'day', string>> | undefined;
}

export type DateFieldApi = ReturnType<typeof createDateField>;

type Draft = Partial<CalendarDate>;
const whole = (d: Draft): d is CalendarDate => d.year !== undefined && d.month !== undefined && d.day !== undefined;

/** A date being typed part by part: the parts in the locale's order, and the whole once it is one. */
export function createDateField(options: DateFieldOptions = {}) {
  const locale = () => options.locale ?? defaultLocale();
  const [value, setValue] = createControllable<CalendarDate | null>({
    value: () => options.value?.(),
    defaultValue: options.defaultValue ?? null,
    onChange: (next) => options.onValueChange?.(next),
  });
  // A Japanese year means nothing without its era, so those are typed as Gregorian years.
  const system = () => calendarSystem(options.calendar === 'japanese' ? 'gregory' : options.calendar);
  const thisYear = () => system().year(today());
  // The draft holds the calendar's own numbers: its year, the month's place in it, and the day.
  const toDraft = (date: CalendarDate): Draft => {
    const year = system().year(date);
    const months = monthsOfYear(system(), year) ?? [];
    const month = months.findIndex((first) => toISODate(first) > toISODate(date));
    return { year, month: month < 0 ? months.length : month, day: system().day(date) };
  };
  const toValue = (d: Draft): CalendarDate | null => {
    if (!whole(d)) return null;
    const first = monthsOfYear(system(), d.year)?.[d.month - 1];
    return first && d.day <= monthLength(system(), first) ? addDays(first, d.day - 1) : null;
  };
  const initial = untrack(value);
  const [draft, setDraft] = signal<Draft>(initial ? toDraft(initial) : {});
  const sync = () => {
    const next = untrack(value);
    if (next) setDraft(toDraft(next));
    else {
      const date = toValue(untrack(draft));
      if (date && !options.isInvalid?.(date)) setDraft({});
    }
  };
  let shown = untrack(system);
  effect(() => {
    value();
    // Numbers typed in one calendar mean nothing in another.
    if (system() !== shown) {
      shown = system();
      setDraft({});
    }
    sync();
  });
  const commit = () => {
    const date = toValue(untrack(draft));
    const next = date && !options.isInvalid?.(date) ? date : null;
    const current = untrack(value);
    if ((next && toISODate(next)) === (current && toISODate(current))) return;
    setValue(next);
    sync();
  };
  // Until the year or month is typed, allow what any of the coming years could hold.
  const monthsIn = (year: number | undefined) =>
    (year === undefined ? undefined : monthsOfYear(system(), year)) ?? monthsOfYear(system(), thisYear())!;
  const near = (year: number | undefined) =>
    year !== undefined && monthsOfYear(system(), year) ? [year] : [0, 1, 2, 3, 4, 5, 6, 7].map((n) => thisYear() + n);
  const maxMonth = (d: Draft) =>
    Math.max(
      ...near(d.year)
        .slice(0, 3)
        .map((year) => monthsIn(year).length),
    );
  const maxDay = (d: Draft) => {
    const lengths = near(d.year).flatMap((year) => {
      const months = monthsIn(year);
      const asked = d.month === undefined ? months : months.slice(d.month - 1, d.month);
      return asked.map((first) => monthLength(system(), first));
    });
    return lengths.length ? Math.max(...lengths) : 31;
  };
  const set = (part: keyof CalendarDate) => (number: number | undefined, partial?: boolean) => {
    const next: Draft = { ...untrack(draft), [part]: number };
    if (number === undefined) delete next[part];
    if (next.month !== undefined && !partial) next.month = Math.min(next.month, maxMonth(next));
    if (next.day !== undefined && !partial) next.day = Math.min(next.day, maxDay(next));
    setDraft(next);
    if (!partial) commit();
  };
  const kinds: Record<string, Segment> = {
    year: {
      type: 'year',
      min: 1,
      // The largest year these calendars reach from the last Gregorian one.
      max: () => system().year({ year: 9999, month: 1, day: 1 }),
      digits: 4,
      page: 5,
      get start() {
        return thisYear();
      },
      value: () => draft().year,
      set: set('year'),
    },
    month: {
      type: 'month',
      min: 1,
      max: () => maxMonth(draft()),
      digits: 2,
      page: 3,
      value: () => draft().month,
      set: set('month'),
      text: (month) => {
        const first = monthsIn(draft().year)[month - 1];
        return first ? system().format(first, { month: 'long' }, locale()) : String(month);
      },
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
  const items = memo(() =>
    new Intl.DateTimeFormat(locale(), {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      timeZone: 'UTC',
      calendar: system().order,
    })
      .formatToParts(toDate({ year: 2000, month: 1, day: 2 }))
      .map(
        (part) =>
          kinds[(part.type as string) === 'relatedYear' ? 'year' : part.type] ??
          (part.type === 'era' ? '' : part.value),
      )
      // The era's own space goes with it.
      .filter((item, index, all) => item !== '' && !(typeof item === 'string' && !item.trim() && !all[index + 1])),
  );
  const invalid = () => {
    const date = toValue(draft());
    return date !== null && Boolean(options.isInvalid?.(date));
  };
  const segments = memo(() => {
    const [all, lang] = [items(), locale()];
    return untrack(() =>
      createSegments({
        locale: lang,
        items: all,
        get labels() {
          return options.labels;
        },
        get disabled() {
          return options.disabled;
        },
        invalid,
        commit,
      }),
    );
  });
  return {
    get locale() {
      return locale();
    },
    value,
    get items() {
      return items();
    },
    commit,
    invalid,
    /** The parts in the groups to draw them in, and the props of the `input` of each. New ones for another locale. */
    segments,
    /** The element around the parts. Name it with `aria-label`. */
    getRootProps() {
      return {
        role: 'group' as const,
        get 'data-disabled'() {
          return options.disabled ? '' : undefined;
        },
        get 'data-invalid'() {
          return invalid() ? '' : undefined;
        },
      };
    },
  };
}
