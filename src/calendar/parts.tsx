import { useLocale } from '../internal/locale.js';
import { createContext, For, onMount, type Renderable, splitProps, untrack, useContext } from '@brishstack/js';
import { addDays, type CalendarDate, compareDates, today, toISODate } from '../internal/date.js';
import { rtlOf } from '../internal/direction.js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { createIds } from '../internal/ids.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { type CalendarApi, type CalendarOptions, createCalendar } from './create-calendar.js';

const CalendarContext = createContext<(CalendarApi & { headingId: string }) | undefined>(undefined);

function useCalendar() {
  const calendar = useContext(CalendarContext);
  if (!calendar) throw new Error('@brishstack/primitives: a Calendar part must be used inside <Calendar.Root>.');
  return calendar;
}

export type CalendarRootProps = PartProps<'div'> &
  Omit<CalendarOptions, 'value'> & {
    value?: CalendarDate | null | undefined;
    /** Focuses the chosen day when the calendar appears. */
    autoFocus?: boolean | undefined;
  };

const dayIn = (root: Element | undefined, date: CalendarDate) =>
  root?.querySelector<HTMLElement>(`[data-date="${toISODate(date)}"]:not([data-outside])`);

function Root(props: CalendarRootProps): Renderable {
  const [own, rest] = splitProps(props, [
    'value',
    'defaultValue',
    'onValueChange',
    'locale',
    'calendar',
    'firstDayOfWeek',
    'min',
    'max',
    'isDateUnavailable',
    'autoFocus',
    'children',
    'ref',
  ]);
  const locale = useLocale(() => own.locale);
  const calendar = createCalendar({
    value: () => own.value,
    defaultValue: own.defaultValue,
    onValueChange: (value) => own.onValueChange?.(value),
    isDateUnavailable: (date) => Boolean(own.isDateUnavailable?.(date)),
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
  });
  const ids = createIds('heading');
  let element: Element | undefined;
  onMount(() => {
    if (own.autoFocus) queueMicrotask(() => dayIn(element, untrack(calendar.focused))?.focus());
  });
  return (
    <CalendarContext.Provider value={{ ...calendar, headingId: ids.heading }}>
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
  const [own, rest] = splitProps(props, ['onKeyDown']);
  const onKeyDown = (event: KeyboardEvent) => {
    const grid = event.currentTarget as Element;
    const next = calendar.keyTarget(event, rtlOf(grid as HTMLElement) === 'rtl');
    if (!next) return;
    event.preventDefault();
    calendar.setFocused(next);
    queueMicrotask(() => dayIn(grid, untrack(calendar.focused))?.focus());
  };
  const day = (date: CalendarDate) => {
    const outside = !calendar.inMonth(date);
    const chosen = () => {
      const value = calendar.value();
      return !outside && value !== null && compareDates(value, date) === 0;
    };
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
          aria-label={calendar.format(date, { dateStyle: 'full' })}
          aria-disabled={calendar.unavailable(date) ? 'true' : undefined}
          tabindex={!outside && compareDates(calendar.focused(), date) === 0 ? 0 : -1}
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
      {...rest}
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

/** A month to pick a day from. */
export const Calendar = { Root, Heading, Previous, Next, Grid };
