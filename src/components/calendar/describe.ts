import { describe, each, nested, part } from '../../internal/describe.js';
import type { CalendarDate } from '../../internal/date.js';
import { type CalendarApi, type CalendarOptions, createCalendar } from './create-calendar.js';
import {
  createRangeCalendar,
  type DateRange,
  type RangeCalendarApi,
  type RangeCalendarOptions,
} from './create-range-calendar.js';

interface FrameOptions {
  /** Focuses the chosen day when the calendar appears. */
  autoFocus?: boolean | undefined;
}
export type CalendarRootOptions = FrameOptions &
  Omit<CalendarOptions, 'value'> & { value?: CalendarDate | null | undefined };
export type CalendarRangeOptions = FrameOptions &
  Omit<RangeCalendarOptions, 'value'> & { value?: DateRange | null | undefined };

type Either = CalendarApi | RangeCalendarApi;
const frame = <Options extends FrameOptions>() =>
  part('div', (calendar: Either, user: Options) => ({ props: calendar.getRootProps(user) }), {
    own: [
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
    ] as never,
  });

const rangeParts = describe<CalendarRangeOptions>()({
  name: 'Calendar',
  create: createRangeCalendar,
  live: ['value'],
  root: frame<CalendarRangeOptions>(),
  parts: {},
});

/** A month to pick a day from, or a range of days. */
export const calendarParts = describe<CalendarRootOptions>()({
  name: 'Calendar',
  create: createCalendar,
  live: ['value'],
  root: frame<CalendarRootOptions>(),
  parts: {
    /** In place of `Root`, to choose the first and the last day of a range. */
    Range: nested(rangeParts, undefined, 'Calendar'),
    /** The month and year shown; read out when they change. */
    Heading: part(
      'div',
      (calendar: Either) => ({ props: calendar.getHeadingProps(), inside: [() => calendar.title()] }),
      { yields: ['aria-live'] },
    ),
    /** Name it with `aria-label`. */
    Previous: part('button', (calendar: Either) => ({ props: calendar.getPreviousProps() }), {
      yields: ['aria-disabled', 'data-disabled'],
    }),
    /** Name it with `aria-label`. */
    Next: part('button', (calendar: Either) => ({ props: calendar.getNextProps() }), {
      yields: ['aria-disabled', 'data-disabled'],
    }),
    /** The table of days. It is one tab stop; arrows, Home, End and PageUp/Down move within it. */
    Grid: part(
      'table',
      (calendar: Either) => ({
        props: calendar.getGridProps(),
        inside: [
          {
            tag: 'thead' as const,
            inside: [
              {
                tag: 'tr' as const,
                inside: [
                  each(
                    () => calendar.weekdays(),
                    (weekday) => ({
                      tag: 'th' as const,
                      props: { scope: 'col', abbr: weekday.long },
                      inside: [weekday.short],
                    }),
                  ),
                ],
              },
            ],
          },
          {
            tag: 'tbody' as const,
            inside: [
              each(
                () => calendar.weeks(),
                (week) => ({
                  tag: 'tr' as const,
                  inside: [
                    each(
                      () => week,
                      (date) => ({
                        tag: 'td' as const,
                        props: calendar.getCellProps(date),
                        inside: [
                          {
                            tag: 'button' as const,
                            props: calendar.getDayProps(date),
                            inside: [() => calendar.dayText(date)],
                          },
                        ],
                      }),
                    ),
                  ],
                }),
              ),
            ],
          },
        ],
      }),
      { yields: ['role', 'aria-labelledby', 'aria-multiselectable'] },
    ),
  },
});
