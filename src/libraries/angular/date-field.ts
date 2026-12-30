// Written by `npm run angular`, from `src/components/date-field`.
import { Component, input, output } from '@angular/core';
import { dateFieldParts } from '../../components/date-field/describe.js';
import { Filled, type Flag, INSIDE, type Option, PARTS_OF_INNER, type Told, provides, toBoolean } from './make.js';

@Component({
  selector: '[bsDateField]',
  template: INSIDE,
  imports: [PARTS_OF_INNER],
  providers: provides(() => DateFieldRoot, 'DateField'),
})
export class DateFieldRoot extends Filled {
  protected readonly $of = [dateFieldParts, 'Root'] as const;
  readonly defaultValue = input<Option<typeof dateFieldParts, 'Root', 'defaultValue'>>();
  /** A whole date, or `null` once a part is emptied. */
  readonly valueChange = output<Told<typeof dateFieldParts, 'Root', 'onValueChange'>>();
  readonly locale = input<Option<typeof dateFieldParts, 'Root', 'locale'>>();
  /** The calendar typed in, as `Calendar.Root` takes it. The value stays Gregorian. */
  readonly calendar = input<Option<typeof dateFieldParts, 'Root', 'calendar'>>();
  /** A whole date that may not be chosen: it is marked, and the value stays `null`. */
  readonly isInvalid = input<Option<typeof dateFieldParts, 'Root', 'isInvalid'>>();
  readonly disabled = input<
    Option<typeof dateFieldParts, 'Root', 'disabled'>,
    Flag<typeof dateFieldParts, 'Root', 'disabled'>
  >(undefined, { transform: toBoolean });
  /** Names for the parts, in place of the locale's. */
  readonly labels = input<Option<typeof dateFieldParts, 'Root', 'labels'>>();
  readonly value = input<Option<typeof dateFieldParts, 'Root', 'value'>>();
  /** Submits the date as `YYYY-MM-DD` with the form. */
  readonly name = input<Option<typeof dateFieldParts, 'Root', 'name'>>();
  /** With a name: the form is not sent while it is empty. */
  readonly required = input<
    Option<typeof dateFieldParts, 'Root', 'required'>,
    Flag<typeof dateFieldParts, 'Root', 'required'>
  >(undefined, { transform: toBoolean });
}

/** A date typed part by part, in the locale's order. Name it with `aria-label`. */
export const DateField = [DateFieldRoot] as const;
