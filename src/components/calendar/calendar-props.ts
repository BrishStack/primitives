import { untrack } from '@brishstack/signals';
import { addDays, type CalendarDate, compareDates, today, toISODate } from '../../internal/date.js';
import { rtlOf } from '../../internal/direction.js';
import { createIds } from '../../internal/ids.js';
import type { Days } from './create-calendar.js';
import type { RangePlace } from './create-range-calendar.js';

const dayIn = (root: Element | undefined, date: CalendarDate) =>
  root?.querySelector<HTMLElement>(`[data-date="${toISODate(date)}"]:not([data-outside])`);

/** The props of the parts, for a calendar of one day and for one of a range. */
export function calendarProps(
  calendar: Omit<Days, 'value'> & {
    chosen: (date: CalendarDate) => boolean;
    place?: (date: CalendarDate) => RangePlace | undefined;
    point?: (date: CalendarDate | undefined) => void;
  },
) {
  const ids = createIds('heading');
  // Not `disabled`, which would drop the focus of the person who just pressed it.
  const stepProps = (by: 1 | -1) => {
    // Off when the month it leads to is wholly outside the range.
    const off = () => {
      const first = calendar.month();
      // The nearest day beyond this month: 31 days on from its first is past the end of any month.
      let edge = addDays(first, by === 1 ? 1 : -1);
      while (by === 1 && calendar.inMonth(edge)) edge = addDays(edge, 1);
      return calendar.outOfRange(edge);
    };
    return {
      get 'aria-disabled'() {
        return off() ? ('true' as const) : undefined;
      },
      get 'data-disabled'() {
        return off() ? '' : undefined;
      },
      onClick: () => {
        if (!untrack(off)) calendar.showMonth(by);
      },
    };
  };
  return {
    /** Around everything. With `autoFocus`, the chosen day has the focus when the calendar appears. */
    getRootProps(own: { autoFocus?: boolean | undefined } = {}) {
      return {
        ref: (el: HTMLElement | undefined) => {
          if (el && own.autoFocus) queueMicrotask(() => dayIn(el, untrack(calendar.focused))?.focus());
        },
      };
    },
    /** For the element with `title()`, read out when it changes. */
    getHeadingProps() {
      return { id: ids.heading, 'aria-live': 'polite' as const };
    },
    getPreviousProps: () => stepProps(-1),
    getNextProps: () => stepProps(1),
    /** The `table`. It is one tab stop; arrows, Home, End and PageUp/Down move within it. */
    getGridProps() {
      return {
        role: 'grid' as const,
        'aria-labelledby': ids.heading,
        'aria-multiselectable': calendar.place ? ('true' as const) : undefined,
        onPointerLeave: () => calendar.point?.(undefined),
        onKeyDown: (event: KeyboardEvent) => {
          const grid = event.currentTarget as Element;
          const next = calendar.keyTarget(event, rtlOf(grid) === 'rtl');
          if (!next) return;
          event.preventDefault();
          calendar.point?.(undefined);
          calendar.setFocused(next);
          queueMicrotask(() => dayIn(grid, untrack(calendar.focused))?.focus());
        },
      };
    },
    /** The `td` of a day. */
    getCellProps(date: CalendarDate) {
      return {
        role: 'gridcell' as const,
        get 'aria-selected'() {
          return calendar.inMonth(date) && calendar.chosen(date) ? ('true' as const) : ('false' as const);
        },
      };
    },
    /** The `button` of a day, in its `td`. */
    getDayProps(date: CalendarDate) {
      const outside = () => !calendar.inMonth(date);
      return {
        type: 'button',
        'data-date': toISODate(date),
        get 'data-outside'() {
          return outside() ? '' : undefined;
        },
        'data-today': compareDates(date, today()) === 0 ? '' : undefined,
        get 'data-weekend'() {
          return calendar.weekend(date) ? '' : undefined;
        },
        get 'data-selected'() {
          return !outside() && calendar.chosen(date) ? '' : undefined;
        },
        get 'data-range'() {
          return outside() ? undefined : calendar.place?.(date);
        },
        get 'aria-label'() {
          return calendar.format(date, { dateStyle: 'full' });
        },
        get 'aria-disabled'() {
          return calendar.unavailable(date) ? ('true' as const) : undefined;
        },
        get tabindex() {
          return !outside() && compareDates(calendar.focused(), date) === 0 ? 0 : -1;
        },
        onPointerEnter: () => calendar.point?.(date),
        onClick: (event: MouseEvent) => {
          const grid = (event.currentTarget as Element).closest('table') as Element;
          const turns = untrack(outside);
          // A day of the next month turns the page, which replaces the button that was pressed.
          if (calendar.select(date) && turns) queueMicrotask(() => dayIn(grid, date)?.focus());
        },
      };
    },
    /** The number on a day. */
    dayText: (date: CalendarDate) => new Intl.NumberFormat(calendar.locale()).format(calendar.day(date)),
  };
}
