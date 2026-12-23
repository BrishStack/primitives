import { effect, type Renderable, signal, splitProps, untrack } from '@brishstack/js';
import { createControllable } from '../internal/controllable.js';
import { type CalendarDate, daysInMonth, defaultLocale, toDate, today, toISODate } from '../internal/date.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { type Segment, Segments } from '../internal/segments.js';

export type DateFieldRootProps = Omit<PartProps<'div'>, 'children'> & {
  value?: CalendarDate | null | undefined;
  defaultValue?: CalendarDate | null | undefined;
  /** A whole date, or `null` once a part is emptied. */
  onValueChange?: ((value: CalendarDate | null) => void) | undefined;
  locale?: string | undefined;
  disabled?: boolean | undefined;
  /** Submits the date as `YYYY-MM-DD` with the form. */
  name?: string | undefined;
  /** Names for the parts, in place of the locale's. */
  labels?: Partial<Record<'year' | 'month' | 'day', string>> | undefined;
};

type Draft = Partial<CalendarDate>;
const whole = (d: Draft): d is CalendarDate => d.year !== undefined && d.month !== undefined && d.day !== undefined;

/** A date typed part by part, in the locale's order. Name it with `aria-label`. */
function Root(props: DateFieldRootProps): Renderable {
  const [own, rest] = splitProps(props, [
    'value',
    'defaultValue',
    'onValueChange',
    'locale',
    'disabled',
    'name',
    'labels',
  ]);
  const locale = own.locale ?? defaultLocale();
  const [value, setValue] = createControllable<CalendarDate | null>({
    value: () => own.value,
    defaultValue: own.defaultValue ?? null,
    onChange: (next) => own.onValueChange?.(next),
  });
  const [draft, setDraft] = signal<Draft>(untrack(value) ?? {});
  const sync = () => {
    const next = untrack(value);
    if (next) setDraft(next);
    else if (whole(untrack(draft))) setDraft({});
  };
  effect(() => {
    value();
    sync();
  });
  const commit = () => {
    const d = untrack(draft);
    const next = whole(d) ? d : null;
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
  return (
    <Polymorphic tag="div" role="group" data-disabled={own.disabled ? '' : undefined} {...rest}>
      <Segments locale={locale} items={items} labels={own.labels} disabled={own.disabled} commit={commit} />
      {own.name !== undefined && (
        <input type="hidden" name={own.name} prop:value={value() ? toISODate(value() as CalendarDate) : ''} />
      )}
    </Polymorphic>
  );
}

/** A date field. */
export const DateField = { Root };
