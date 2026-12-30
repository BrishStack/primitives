import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import {
  type CalendarRangeOptions,
  type CalendarRootOptions,
  calendarParts,
} from '../../../components/calendar/describe.js';

export type CalendarRootProps = PartProps<'div'> & CalendarRootOptions;
export type CalendarRangeProps = PartProps<'div'> & CalendarRangeOptions;

/** A month to pick a day from, or a range of days. */
export const Calendar = brishParts(calendarParts);
