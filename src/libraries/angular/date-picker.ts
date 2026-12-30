// Written by `npm run angular`, from `src/components/date-picker`.
import { Component, Directive, input, output } from '@angular/core';
import { datePickerParts } from '../../components/date-picker/describe.js';
import {
  type Digits,
  Filled,
  type Flag,
  INSIDE,
  Leaving,
  type Option,
  PARTS_OF_INNER,
  Piece,
  type Told,
  provides,
  toBoolean,
  toNumber,
} from './make.js';

@Directive({
  selector: '[bsDatePicker]',
  providers: provides(() => DatePickerRoot, 'Dialog'),
})
export class DatePickerRoot extends Piece {
  protected readonly $of = [datePickerParts, 'Root'] as const;
  readonly defaultOpen = input<
    Option<typeof datePickerParts, 'Root', 'defaultOpen'>,
    Flag<typeof datePickerParts, 'Root', 'defaultOpen'>
  >(undefined, { transform: toBoolean });
  readonly openChange = output<Told<typeof datePickerParts, 'Root', 'onOpenChange'>>();
  /** Trap focus, lock page scroll and hide the page behind. Default: yes. */
  readonly modal = input<
    Option<typeof datePickerParts, 'Root', 'modal'>,
    Flag<typeof datePickerParts, 'Root', 'modal'>
  >(undefined, { transform: toBoolean });
  /** Default: yes. */
  readonly closeOnEscape = input<
    Option<typeof datePickerParts, 'Root', 'closeOnEscape'>,
    Flag<typeof datePickerParts, 'Root', 'closeOnEscape'>
  >(undefined, { transform: toBoolean });
  /** Default: yes. */
  readonly closeOnOutsidePress = input<
    Option<typeof datePickerParts, 'Root', 'closeOnOutsidePress'>,
    Flag<typeof datePickerParts, 'Root', 'closeOnOutsidePress'>
  >(undefined, { transform: toBoolean });
  /** Text the dialog adds itself. */
  readonly labels = input<Option<typeof datePickerParts, 'Root', 'labels'>>();
  /** Before focus moves in. `event.preventDefault()` leaves focus where it is. */
  readonly openAutoFocus = output<Told<typeof datePickerParts, 'Root', 'onOpenAutoFocus'>>();
  /** Before focus returns to the trigger. `event.preventDefault()` leaves focus where it is. */
  readonly closeAutoFocus = output<Told<typeof datePickerParts, 'Root', 'onCloseAutoFocus'>>();
  /** Escape was pressed. `event.preventDefault()` keeps the dialog open. */
  readonly escapeKeyDown = output<Told<typeof datePickerParts, 'Root', 'onEscapeKeyDown'>>();
  /** A press landed outside. `event.preventDefault()` keeps the dialog open. */
  readonly pointerDownOutside = output<Told<typeof datePickerParts, 'Root', 'onPointerDownOutside'>>();
  /** Warn in development when there is no Title. Default: yes. A popover does not need one. */
  readonly requireTitle = input<
    Option<typeof datePickerParts, 'Root', 'requireTitle'>,
    Flag<typeof datePickerParts, 'Root', 'requireTitle'>
  >(undefined, { transform: toBoolean });
  /** The open state, when you own it. */
  readonly open = input<Option<typeof datePickerParts, 'Root', 'open'>, Flag<typeof datePickerParts, 'Root', 'open'>>(
    undefined,
    { transform: toBoolean },
  );
  /** Which side of the anchor, and how it lines up. Default `'bottom'`. */
  readonly placement = input<Option<typeof datePickerParts, 'Root', 'placement'>>();
  /** The gap to the anchor. Default 0. */
  readonly offset = input<
    Option<typeof datePickerParts, 'Root', 'offset'>,
    Digits<typeof datePickerParts, 'Root', 'offset'>
  >(undefined, { transform: toNumber });
  /** Switch sides when there is no room. Default on. */
  readonly flip = input<Option<typeof datePickerParts, 'Root', 'flip'>, Flag<typeof datePickerParts, 'Root', 'flip'>>(
    undefined,
    { transform: toBoolean },
  );
  /** Stay inside the viewport by this much. `false` is off. Default 0. */
  readonly shift = input<Option<typeof datePickerParts, 'Root', 'shift'>>();
  /** Default: the anchor's computed direction. */
  readonly dir = input<Option<typeof datePickerParts, 'Root', 'dir'>>();
  /** The arrow's size, for its place along the edge. Default 10. */
  readonly arrowSize = input<
    Option<typeof datePickerParts, 'Root', 'arrowSize'>,
    Digits<typeof datePickerParts, 'Root', 'arrowSize'>
  >(undefined, { transform: toNumber });
  readonly defaultValue = input<Option<typeof datePickerParts, 'Root', 'defaultValue'>>();
  readonly valueChange = output<Told<typeof datePickerParts, 'Root', 'onValueChange'>>();
  readonly locale = input<Option<typeof datePickerParts, 'Root', 'locale'>>();
  /** The calendar the popup shows, for the popup and the typed field, as `Calendar.Root` takes it. */
  readonly calendar = input<Option<typeof datePickerParts, 'Root', 'calendar'>>();
  readonly min = input<Option<typeof datePickerParts, 'Root', 'min'>>();
  readonly max = input<Option<typeof datePickerParts, 'Root', 'max'>>();
  readonly isDateUnavailable = input<Option<typeof datePickerParts, 'Root', 'isDateUnavailable'>>();
  readonly value = input<Option<typeof datePickerParts, 'Root', 'value'>>();
}

/** The typed field, kept in step with the calendar. */
@Component({
  selector: '[bsDatePickerField]',
  template: INSIDE,
  imports: [PARTS_OF_INNER],
  providers: provides(() => DatePickerField, 'DateField'),
})
export class DatePickerField extends Filled {
  protected readonly $of = [datePickerParts, 'Field'] as const;
  readonly locale = input<Option<typeof datePickerParts, 'Field', 'locale'>>();
  /** The calendar typed in, as `Calendar.Root` takes it. The value stays Gregorian. */
  readonly calendar = input<Option<typeof datePickerParts, 'Field', 'calendar'>>();
  /** A whole date that may not be chosen: it is marked, and the value stays `null`. */
  readonly isInvalid = input<Option<typeof datePickerParts, 'Field', 'isInvalid'>>();
  readonly disabled = input<
    Option<typeof datePickerParts, 'Field', 'disabled'>,
    Flag<typeof datePickerParts, 'Field', 'disabled'>
  >(undefined, { transform: toBoolean });
  /** Names for the parts, in place of the locale's. */
  readonly labels = input<Option<typeof datePickerParts, 'Field', 'labels'>>();
  /** Submits the date as `YYYY-MM-DD` with the form. */
  readonly name = input<Option<typeof datePickerParts, 'Field', 'name'>>();
  /** With a name: the form is not sent while it is empty. */
  readonly required = input<
    Option<typeof datePickerParts, 'Field', 'required'>,
    Flag<typeof datePickerParts, 'Field', 'required'>
  >(undefined, { transform: toBoolean });
}

@Directive({
  selector: '[bsDatePickerTrigger]',
})
export class DatePickerTrigger extends Piece {
  protected readonly $of = [datePickerParts, 'Trigger'] as const;
}

@Directive({
  selector: '[bsDatePickerContent]',
})
export class DatePickerContent extends Leaving {
  protected readonly $of = [datePickerParts, 'Content'] as const;
}

/** A calendar inside `Content`. Choosing a day closes the picker. */
@Directive({
  selector: '[bsDatePickerCalendar]',
  providers: provides(() => DatePickerCalendar, 'Calendar'),
})
export class DatePickerCalendar extends Piece {
  protected readonly $of = [datePickerParts, 'Calendar'] as const;
  readonly locale = input<Option<typeof datePickerParts, 'Calendar', 'locale'>>();
  /** The calendar shown: `'gregory'` (default), one `Intl` knows (`'persian'`, `'islamic-umalqura'`, `'buddhist'`, …) or `'bangla-bd'`. Dates in and out are Gregorian whichever it is. */
  readonly calendar = input<Option<typeof datePickerParts, 'Calendar', 'calendar'>>();
  /** 0 is Sunday. By default the locale's. */
  readonly firstDayOfWeek = input<
    Option<typeof datePickerParts, 'Calendar', 'firstDayOfWeek'>,
    Digits<typeof datePickerParts, 'Calendar', 'firstDayOfWeek'>
  >(undefined, { transform: toNumber });
  readonly min = input<Option<typeof datePickerParts, 'Calendar', 'min'>>();
  readonly max = input<Option<typeof datePickerParts, 'Calendar', 'max'>>();
  readonly isDateUnavailable = input<Option<typeof datePickerParts, 'Calendar', 'isDateUnavailable'>>();
  /** Focuses the chosen day when the calendar appears. */
  readonly autoFocus = input<
    Option<typeof datePickerParts, 'Calendar', 'autoFocus'>,
    Flag<typeof datePickerParts, 'Calendar', 'autoFocus'>
  >(undefined, { transform: toBoolean });
}

/** A date field with a calendar in a popover. */
export const DatePicker = [
  DatePickerRoot,
  DatePickerField,
  DatePickerTrigger,
  DatePickerContent,
  DatePickerCalendar,
] as const;
