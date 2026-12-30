// Written by `npm run angular`, from `src/components/time-field`.
import { Component, input, output } from '@angular/core';
import { timeFieldParts } from '../../components/time-field/describe.js';
import { Filled, type Flag, INSIDE, type Option, PARTS_OF_INNER, type Told, provides, toBoolean } from './make.js';

@Component({
  selector: '[bsTimeField]',
  template: INSIDE,
  imports: [PARTS_OF_INNER],
  providers: provides(() => TimeFieldRoot, 'TimeField'),
})
export class TimeFieldRoot extends Filled {
  protected readonly $of = [timeFieldParts, 'Root'] as const;
  readonly defaultValue = input<Option<typeof timeFieldParts, 'Root', 'defaultValue'>>();
  readonly valueChange = output<Told<typeof timeFieldParts, 'Root', 'onValueChange'>>();
  readonly locale = input<Option<typeof timeFieldParts, 'Root', 'locale'>>();
  /** 12 or 24. By default the locale's. */
  readonly hourCycle = input<Option<typeof timeFieldParts, 'Root', 'hourCycle'>>();
  readonly showSeconds = input<
    Option<typeof timeFieldParts, 'Root', 'showSeconds'>,
    Flag<typeof timeFieldParts, 'Root', 'showSeconds'>
  >(undefined, { transform: toBoolean });
  readonly disabled = input<
    Option<typeof timeFieldParts, 'Root', 'disabled'>,
    Flag<typeof timeFieldParts, 'Root', 'disabled'>
  >(undefined, { transform: toBoolean });
  /** Names for the parts, in place of the locale's. */
  readonly labels = input<Option<typeof timeFieldParts, 'Root', 'labels'>>();
  readonly value = input<Option<typeof timeFieldParts, 'Root', 'value'>>();
  /** Submits the time as `HH:MM:SS` with the form. */
  readonly name = input<Option<typeof timeFieldParts, 'Root', 'name'>>();
  /** With a name: the form is not sent while it is empty. */
  readonly required = input<
    Option<typeof timeFieldParts, 'Root', 'required'>,
    Flag<typeof timeFieldParts, 'Root', 'required'>
  >(undefined, { transform: toBoolean });
}

/** A time typed part by part. Name it with `aria-label`. */
export const TimeField = [TimeFieldRoot] as const;
