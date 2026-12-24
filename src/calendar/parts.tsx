import { useLocale } from '../internal/locale.js';
import {
  createContext,
  For,
  mergeProps,
  onMount,
  type Renderable,
  splitProps,
  untrack,
  useContext,
} from '@brishstack/js';
import { addDays, type CalendarDate, compareDates, today, toISODate } from '../internal/date.js';
import { rtlOf } from '../internal/direction.js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { createIds } from '../internal/ids.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { type CalendarApi, type CalendarOptions, createCalendar } from './create-calendar.js';
import {
  createRangeCalendar,
  type DateRange,
  type RangeCalendarOptions,
  type RangePlace,
} from './create-range-calendar.js';

type Days = Omit<CalendarApi, 'value'> & {
  chosen: (date: CalendarDate) => boolean;
  place?: (date: CalendarDate) => RangePlace | undefined;
  point?: (date: CalendarDate | undefined) => void;
};
const CalendarContext = createContext<(Days & { headingId: string }) | undefined>(undefined);

function useCalendar() {
  const calendar = useContext(CalendarContext);
  if (!calendar) throw new Error('@brishstack/primitives: a Calendar part must be used inside <Calendar.Root>.');
  return calendar;
}

type FrameProps = PartProps<'div'> & {
  /** Focuses the chosen day when the calendar appears. */
  autoFocus?: boolean | undefined;
};
export type CalendarRootProps = FrameProps &
  Omit<CalendarOptions, 'value'> & { value?: CalendarDate | null | undefined };
export type CalendarRangeProps = FrameProps &
  Omit<RangeCalendarOptions, 'value'> & { value?: DateRange | null | undefined };

const optionNames = [
  'value',
  'defaultValue',
  'onValueChange',
  'locale',
  'calendar',
  'firstDayOfWeek',
  'min',
  'max',
  'isDateUnavailable',
] as const;

const dayIn = (root: Element | undefined, date: CalendarDate) =>
  root?.querySelector<HTMLElement>(`[data-date="${toISODate(date)}"]:not([data-outside])`);

/** What the two roots share: the options as they are now, whichever way they come in. */
function settings<T extends Omit<CalendarOptions, 'value' | 'defaultValue' | 'onValueChange'>>(own: T) {
  const locale = useLocale(() => own.locale);
  return {
    get isDateUnavailable() {
      return own.isDateUnavailable;
    },
    get calendar() {
      return own.calendar;
    },
    get locale() {
      return locale();
    },
    get firstDayOfWeek() {
      return own.firstDayOfWeek;
    },
    get min() {
      return own.min;
    },
    get max() {
      return own.max;
    },
  };
}

function Frame(props: FrameProps & { days: Days }): Renderable {
  const [own, rest] = splitProps(props, ['days', 'autoFocus', 'children', 'ref']);
  const { days } = own;
  const ids = createIds('heading');
  let element: Element | undefined;
  onMount(() => {
    if (own.autoFocus) queueMicrotask(() => dayIn(element, untrack(days.focused))?.focus());
  });
  return (
    <CalendarContext.Provider value={{ ...days, headingId: ids.heading }}>
      <Polymorphic
        tag="div"
        {...rest}
        ref={mergeRefs<HTMLElement>(own.ref as never, (el) => {
          element = el;
        })}
      >
        {own.children}
      </Polymorphic>
    </CalendarContext.Provider>
  );
}

function Root(props: CalendarRootProps): Renderable {
  const [own, rest] = splitProps(props, optionNames);
  const calendar = createCalendar(
    mergeProps(settings(own), {
      value: () => own.value,
      defaultValue: own.defaultValue,
      onValueChange: (value: CalendarDate) => own.onValueChange?.(value),
    }),
  );
  const chosen = (date: CalendarDate) => {
    const value = calendar.value();
    return value !== null && compareDates(value, date) === 0;
  };
  return <Frame {...rest} days={{ ...calendar, chosen }} />;
}

/** In place of `Root`, to choose the first and the last day of a range. */
function Range(props: CalendarRangeProps): Renderable {
  const [own, rest] = splitProps(props, optionNames);
  const calendar = createRangeCalendar(
    mergeProps(settings(own), {
      value: () => own.value,
      defaultValue: own.defaultValue,
      onValueChange: (value: DateRange) => own.onValueChange?.(value),
    }),
  );
  return <Frame {...rest} days={{ ...calendar, chosen: (date) => calendar.place(date) !== undefined }} />;
}

/** The month and year shown; read out when they change. */
function Heading(props: PartProps<'div'>): Renderable {
  const calendar = useCalendar();
  return (
    <Polymorphic tag="div" aria-live="polite" {...props} id={calendar.headingId}>
      {calendar.title()}
    </Polymorphic>
  );
}

function Step(props: PartProps<'button'> & { by: 1 | -1 }): Renderable {
  const calendar = useCalendar();
  const [own, rest] = splitProps(props, ['by', 'onClick']);
  // Disabled when the month it leads to is wholly outside the range.
  const off = () => {
    const first = calendar.month();
    // The nearest day beyond this month: 31 days on from its first is past the end of any month.
    let edge = addDays(first, own.by === 1 ? 1 : -1);
    while (own.by === 1 && calendar.inMonth(edge)) edge = addDays(edge, 1);
    return calendar.outOfRange(edge);
  };
  return (
    <Polymorphic
      tag="button"
      type="button"
      // Not `disabled`, which would drop the focus of the person who just pressed it.
      aria-disabled={off() ? 'true' : undefined}
      data-disabled={off() ? '' : undefined}
      {...rest}
      onClick={composeHandlers(
        own.onClick as ((event: Event) => void) | undefined,
        () => !off() && calendar.showMonth(own.by),
      )}
    />
  );
}

/** Name it with `aria-label`. */
function Previous(props: PartProps<'button'>): Renderable {
  return <Step {...props} by={-1} />;
}

/** Name it with `aria-label`. */
function Next(props: PartProps<'button'>): Renderable {
  return <Step {...props} by={1} />;
}

/** The table of days. It is one tab stop; arrows, Home, End and PageUp/Down move within it. */
function Grid(props: PartProps<'table'>): Renderable {
  const calendar = useCalendar();
  const [own, rest] = splitProps(props, ['onKeyDown', 'onPointerLeave']);
  const onKeyDown = (event: KeyboardEvent) => {
    const grid = event.currentTarget as Element;
    const next = calendar.keyTarget(event, rtlOf(grid as HTMLElement) === 'rtl');
    if (!next) return;
    event.preventDefault();
    calendar.point?.(undefined);
    calendar.setFocused(next);
    queueMicrotask(() => dayIn(grid, untrack(calendar.focused))?.focus());
  };
  const day = (date: CalendarDate) => {
    const outside = !calendar.inMonth(date);
    const chosen = () => !outside && calendar.chosen(date);
    return (
      // biome-ignore lint/a11y/useFocusableInteractive: the button inside takes the focus.
      // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: a cell of a grid is a gridcell.
      <td role="gridcell" aria-selected={chosen() ? 'true' : 'false'}>
        <button
          type="button"
          data-date={toISODate(date)}
          data-outside={outside ? '' : undefined}
          data-today={compareDates(date, today()) === 0 ? '' : undefined}
          data-weekend={calendar.weekend(date) ? '' : undefined}
          data-selected={chosen() ? '' : undefined}
          data-range={outside ? undefined : calendar.place?.(date)}
          aria-label={calendar.format(date, { dateStyle: 'full' })}
          aria-disabled={calendar.unavailable(date) ? 'true' : undefined}
          tabindex={!outside && compareDates(calendar.focused(), date) === 0 ? 0 : -1}
          onPointerEnter={() => calendar.point?.(date)}
          onClick={(event: MouseEvent) => {
            const grid = (event.currentTarget as Element).closest('table') as Element;
            // A day of the next month turns the page, which replaces the button that was pressed.
            if (calendar.select(date) && outside) queueMicrotask(() => dayIn(grid, date)?.focus());
          }}
        >
          {new Intl.NumberFormat(calendar.locale()).format(calendar.day(date))}
        </button>
      </td>
    );
  };
  return (
    <Polymorphic
      tag="table"
      role="grid"
      aria-labelledby={calendar.headingId}
      aria-multiselectable={calendar.place ? 'true' : undefined}
      {...rest}
      onPointerLeave={composeHandlers(own.onPointerLeave as ((event: Event) => void) | undefined, () =>
        calendar.point?.(undefined),
      )}
      onKeyDown={composeHandlers(own.onKeyDown as ((event: KeyboardEvent) => void) | undefined, onKeyDown)}
    >
      <thead>
        <tr>
          <For each={calendar.weekdays()}>
            {(weekday) => (
              <th scope="col" abbr={weekday.long}>
                {weekday.short}
              </th>
            )}
          </For>
        </tr>
      </thead>
      <tbody>
        <For each={calendar.weeks()}>
          {(week) => (
            <tr>
              <For each={week}>{day}</For>
            </tr>
          )}
        </For>
      </tbody>
    </Polymorphic>
  );
}

/** A month to pick a day from, or a range of days. */
export const Calendar = { Root, Range, Heading, Previous, Next, Grid };
