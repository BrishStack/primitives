import { effect, memo, signal, untrack } from '@brishstack/signals';
import { createControllable } from '../../internal/controllable.js';
import { defaultLocale } from '../../internal/date.js';
import { createSegments, type Segment } from '../../internal/segments.js';

/** A time of day, with no date and no time zone. `hour` is 0 to 23. */
export interface TimeValue {
  hour: number;
  minute: number;
  second: number;
}

export interface TimeFieldOptions {
  value?: (() => TimeValue | null | undefined) | undefined;
  defaultValue?: TimeValue | null | undefined;
  onValueChange?: ((value: TimeValue | null) => void) | undefined;
  locale?: string | undefined;
  /** 12 or 24. By default the locale's. */
  hourCycle?: 12 | 24 | undefined;
  showSeconds?: boolean | undefined;
  disabled?: boolean | undefined;
  /** Names for the parts, in place of the locale's. */
  labels?: Partial<Record<'hour' | 'minute' | 'second' | 'dayPeriod', string>> | undefined;
}

export type TimeFieldApi = ReturnType<typeof createTimeField>;

type Draft = { hour?: number; minute?: number; second?: number; dayPeriod?: number };
const two = (n: number) => String(n).padStart(2, '0');
export const timeText = (t: TimeValue | null) => (t ? `${two(t.hour)}:${two(t.minute)}:${two(t.second)}` : '');

/** A time being typed part by part. */
export function createTimeField(options: TimeFieldOptions = {}) {
  const locale = () => options.locale ?? defaultLocale();
  // The parts, and whether the clock has two halves: both follow the locale and the options.
  const shape = memo(() => {
    const format = new Intl.DateTimeFormat(locale(), {
      hour: '2-digit',
      minute: '2-digit',
      ...(options.showSeconds ? { second: '2-digit' } : {}),
      ...(options.hourCycle ? { hourCycle: options.hourCycle === 12 ? 'h12' : 'h23' } : {}),
      timeZone: 'UTC',
    });
    const at = (hour: number) => format.formatToParts(new Date(Date.UTC(2000, 0, 1, hour, 5, 9)));
    const half = at(9).some((part) => part.type === 'dayPeriod');
    const periods = [9, 21].map(
      (hour, i) => at(hour).find((part) => part.type === 'dayPeriod')?.value ?? ['AM', 'PM'][i]!,
    );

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
    return { half, items: at(9).map((part) => segments[part.type] ?? part.value) };
  });
  const [value, setValue] = createControllable<TimeValue | null>({
    value: () => options.value?.(),
    defaultValue: options.defaultValue ?? null,
    onChange: (next) => options.onValueChange?.(next),
  });
  const split = (t: TimeValue): Draft =>
    shape().half ? { ...t, hour: t.hour % 12 || 12, dayPeriod: t.hour < 12 ? 0 : 1 } : { ...t };
  const join = (d: Draft): TimeValue | null => {
    const second = options.showSeconds ? d.second : (d.second ?? 0);
    if (d.hour === undefined || d.minute === undefined || second === undefined) return null;
    if (shape().half && d.dayPeriod === undefined) return null;
    const hour = shape().half ? (d.hour % 12) + (d.dayPeriod as number) * 12 : d.hour;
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
    shape();
    sync();
  });
  const commit = () => {
    const next = join(untrack(draft));
    if (timeText(next) === timeText(untrack(value))) return;
    setValue(next);
    sync();
  };
  const segments = memo(() => {
    const [all, lang] = [shape().items, locale()];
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
      return shape().items;
    },
    commit,
    /** The parts in the groups to draw them in, and the props of the `input` of each. New ones for another locale. */
    segments,
    /** The element around the parts. Name it with `aria-label`. */
    getRootProps() {
      return {
        role: 'group' as const,
        get 'data-disabled'() {
          return options.disabled ? '' : undefined;
        },
      };
    },
  };
}
