// Written by `npm run angular`, from `src/components/calendar`.
import { Component, Directive, input, output } from '@angular/core';
import { calendarParts } from '../../components/calendar/describe.js';
import {
  type Digits,
  Filled,
  type Flag,
  INSIDE,
  type Option,
  PARTS_OF_INNER,
  Piece,
  type Told,
  provides,
  toBoolean,
  toNumber,
} from './make.js';

@Directive({
  selector: '[bsCalendar]',
  providers: provides(() => CalendarRoot, 'Calendar'),
})
export class CalendarRoot extends Piece {
  protected readonly $of = [calendarParts, 'Root'] as const;
  readonly defaultValue = input<Option<typeof calendarParts, 'Root', 'defaultValue'>>();
  readonly valueChange = output<Told<typeof calendarParts, 'Root', 'onValueChange'>>();
  readonly locale = input<Option<typeof calendarParts, 'Root', 'locale'>>();
  /** The calendar shown: `'gregory'` (default), one `Intl` knows (`'persian'`, `'islamic-umalqura'`, `'buddhist'`, …) or `'bangla-bd'`. Dates in and out are Gregorian whichever it is. */
  readonly calendar = input<Option<typeof calendarParts, 'Root', 'calendar'>>();
  /** 0 is Sunday. By default the locale's. */
  readonly firstDayOfWeek = input<
    Option<typeof calendarParts, 'Root', 'firstDayOfWeek'>,
    Digits<typeof calendarParts, 'Root', 'firstDayOfWeek'>
  >(undefined, { transform: toNumber });
  readonly min = input<Option<typeof calendarParts, 'Root', 'min'>>();
  readonly max = input<Option<typeof calendarParts, 'Root', 'max'>>();
  readonly isDateUnavailable = input<Option<typeof calendarParts, 'Root', 'isDateUnavailable'>>();
  /** Focuses the chosen day when the calendar appears. */
  readonly autoFocus = input<
    Option<typeof calendarParts, 'Root', 'autoFocus'>,
    Flag<typeof calendarParts, 'Root', 'autoFocus'>
  >(undefined, { transform: toBoolean });
  readonly value = input<Option<typeof calendarParts, 'Root', 'value'>>();
}

/** In place of `Root`, to choose the first and the last day of a range. */
@Directive({
  selector: '[bsCalendarRange]',
  providers: provides(() => CalendarRange, 'Calendar'),
})
export class CalendarRange extends Piece {
  protected readonly $of = [calendarParts, 'Range'] as const;
  readonly locale = input<Option<typeof calendarParts, 'Range', 'locale'>>();
  /** The calendar shown: `'gregory'` (default), one `Intl` knows (`'persian'`, `'islamic-umalqura'`, `'buddhist'`, …) or `'bangla-bd'`. Dates in and out are Gregorian whichever it is. */
  readonly calendar = input<Option<typeof calendarParts, 'Range', 'calendar'>>();
  /** 0 is Sunday. By default the locale's. */
  readonly firstDayOfWeek = input<
    Option<typeof calendarParts, 'Range', 'firstDayOfWeek'>,
    Digits<typeof calendarParts, 'Range', 'firstDayOfWeek'>
  >(undefined, { transform: toNumber });
  readonly min = input<Option<typeof calendarParts, 'Range', 'min'>>();
  readonly max = input<Option<typeof calendarParts, 'Range', 'max'>>();
  readonly isDateUnavailable = input<Option<typeof calendarParts, 'Range', 'isDateUnavailable'>>();
  readonly defaultValue = input<Option<typeof calendarParts, 'Range', 'defaultValue'>>();
  /** Runs when both days are chosen. */
  readonly valueChange = output<Told<typeof calendarParts, 'Range', 'onValueChange'>>();
  /** Focuses the chosen day when the calendar appears. */
  readonly autoFocus = input<
    Option<typeof calendarParts, 'Range', 'autoFocus'>,
    Flag<typeof calendarParts, 'Range', 'autoFocus'>
  >(undefined, { transform: toBoolean });
  readonly value = input<Option<typeof calendarParts, 'Range', 'value'>>();
}

/** The month and year shown; read out when they change. */
@Component({
  selector: '[bsCalendarHeading]',
  template: INSIDE,
  imports: [PARTS_OF_INNER],
})
export class CalendarHeading extends Filled {
  protected readonly $of = [calendarParts, 'Heading'] as const;
}

/** Name it with `aria-label`. */
@Directive({
  selector: '[bsCalendarPrevious]',
})
export class CalendarPrevious extends Piece {
  protected readonly $of = [calendarParts, 'Previous'] as const;
}

/** Name it with `aria-label`. */
@Directive({
  selector: '[bsCalendarNext]',
})
export class CalendarNext extends Piece {
  protected readonly $of = [calendarParts, 'Next'] as const;
}

/** The table of days. It is one tab stop; arrows, Home, End and PageUp/Down move within it. */
@Component({
  selector: '[bsCalendarGrid]',
  template: INSIDE,
  imports: [PARTS_OF_INNER],
})
export class CalendarGrid extends Filled {
  protected readonly $of = [calendarParts, 'Grid'] as const;
}

/** A month to pick a day from, or a range of days. */
export const Calendar = [
  CalendarRoot,
  CalendarRange,
  CalendarHeading,
  CalendarPrevious,
  CalendarNext,
  CalendarGrid,
] as const;
