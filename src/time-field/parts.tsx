import { effect, type Renderable, signal, splitProps, untrack } from '@brishstack/js';
import { createControllable } from '../internal/controllable.js';
import { defaultLocale } from '../internal/date.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { type Segment, Segments } from '../internal/segments.js';

/** A time of day, with no date and no time zone. `hour` is 0 to 23. */
export interface TimeValue {
  hour: number;
  minute: number;
  second: number;
}

export type TimeFieldRootProps = Omit<PartProps<'div'>, 'children'> & {
  value?: TimeValue | null | undefined;
  defaultValue?: TimeValue | null | undefined;
  onValueChange?: ((value: TimeValue | null) => void) | undefined;
  locale?: string | undefined;
  /** 12 or 24. By default the locale's. */
  hourCycle?: 12 | 24 | undefined;
  showSeconds?: boolean | undefined;
  disabled?: boolean | undefined;
  /** Submits the time as `HH:MM:SS` with the form. */
  name?: string | undefined;
  labels?: Partial<Record<'hour' | 'minute' | 'second' | 'dayPeriod', string>> | undefined;
};

type Draft = { hour?: number; minute?: number; second?: number; dayPeriod?: number };
const two = (n: number) => String(n).padStart(2, '0');
const text = (t: TimeValue | null) => (t ? `${two(t.hour)}:${two(t.minute)}:${two(t.second)}` : '');

/** A time typed part by part. Name it with `aria-label`. */
function Root(props: TimeFieldRootProps): Renderable {
  const [own, rest] = splitProps(props, [
    'value',
    'defaultValue',
    'onValueChange',
    'locale',
    'hourCycle',
    'showSeconds',
    'disabled',
    'name',
    'labels',
  ]);
  const locale = own.locale ?? defaultLocale();
  const format = new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    ...(own.showSeconds ? { second: '2-digit' } : {}),
    ...(own.hourCycle ? { hourCycle: own.hourCycle === 12 ? 'h12' : 'h23' } : {}),
    timeZone: 'UTC',
  });
  const at = (hour: number) => format.formatToParts(new Date(Date.UTC(2000, 0, 1, hour, 5, 9)));
  const half = at(9).some((part) => part.type === 'dayPeriod');
  const periods = [9, 21].map(
    (hour, i) => at(hour).find((part) => part.type === 'dayPeriod')?.value ?? ['AM', 'PM'][i]!,
  );

  const [value, setValue] = createControllable<TimeValue | null>({
    value: () => own.value,
    defaultValue: own.defaultValue ?? null,
    onChange: (next) => own.onValueChange?.(next),
  });
  const split = (t: TimeValue): Draft =>
    half ? { ...t, hour: t.hour % 12 || 12, dayPeriod: t.hour < 12 ? 0 : 1 } : { ...t };
  const join = (d: Draft): TimeValue | null => {
    const second = own.showSeconds ? d.second : (d.second ?? 0);
    if (d.hour === undefined || d.minute === undefined || second === undefined) return null;
    if (half && d.dayPeriod === undefined) return null;
    const hour = half ? (d.hour % 12) + (d.dayPeriod as number) * 12 : d.hour;
    return { hour, minute: d.minute, second };
  };
  const initial = untrack(value);
  const [draft, setDraft] = signal<Draft>(initial ? split(initial) : {});
  const sync = () => {
    const next = untrack(value);
    if (next) setDraft(split(next));
    else if (join(untrack(draft))) setDraft({});
  };
  effect(() => {
    value();
    sync();
  });
  const commit = () => {
    const next = join(untrack(draft));
    if (text(next) === text(untrack(value))) return;
    setValue(next);
    sync();
  };
  const segment = (type: keyof Draft, min: number, max: number, page: number, words?: string[]): Segment => ({
    type,
    min,
    max: () => max,
    digits: 2,
    page,
    words,
    value: () => draft()[type],
    set(number, partial) {
      const next: Draft = { ...untrack(draft), [type]: number };
      if (number === undefined) delete next[type];
      setDraft(next);
      if (!partial) commit();
    },
    ...(words ? { text: (i: number) => words[i] as string } : {}),
  });
  const segments: Record<string, Segment> = {
    hour: half ? segment('hour', 1, 12, 3) : segment('hour', 0, 23, 6),
    minute: segment('minute', 0, 59, 15),
    second: segment('second', 0, 59, 15),
    dayPeriod: segment('dayPeriod', 0, 1, 1, periods),
  };
  const items = at(9).map((part) => segments[part.type] ?? part.value);
  return (
    <Polymorphic tag="div" role="group" data-disabled={own.disabled ? '' : undefined} {...rest}>
      <Segments locale={locale} items={items} labels={own.labels} disabled={own.disabled} commit={commit} />
      {own.name !== undefined && <input type="hidden" name={own.name} prop:value={text(value())} />}
    </Polymorphic>
  );
}

/** A time field. */
export const TimeField = { Root };
