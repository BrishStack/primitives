// Written by `npm run angular`, from `src/components/pin-input`.
import { Component, Directive, input, output } from '@angular/core';
import { pinInputParts } from '../../components/pin-input/describe.js';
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

@Component({
  selector: '[bsPinInput]',
  template: INSIDE,
  imports: [PARTS_OF_INNER],
  providers: provides(() => PinInputRoot, 'PinInput'),
})
export class PinInputRoot extends Filled {
  protected readonly $of = [pinInputParts, 'Root'] as const;
  readonly defaultValue = input<Option<typeof pinInputParts, 'Root', 'defaultValue'>>();
  readonly valueChange = output<Told<typeof pinInputParts, 'Root', 'onValueChange'>>();
  /** When every box is filled. */
  readonly complete = output<Told<typeof pinInputParts, 'Root', 'onComplete'>>();
  /** Show dots. */
  readonly mask = input<Option<typeof pinInputParts, 'Root', 'mask'>, Flag<typeof pinInputParts, 'Root', 'mask'>>(
    undefined,
    { transform: toBoolean },
  );
  readonly disabled = input<
    Option<typeof pinInputParts, 'Root', 'disabled'>,
    Flag<typeof pinInputParts, 'Root', 'disabled'>
  >(undefined, { transform: toBoolean });
  /** How many characters. */
  readonly length = input.required<
    Option<typeof pinInputParts, 'Root', 'length'>,
    Digits<typeof pinInputParts, 'Root', 'length'>
  >({ transform: toNumber });
  readonly value = input<Option<typeof pinInputParts, 'Root', 'value'>>();
  /** Default `'numeric'`. */
  readonly type = input<Option<typeof pinInputParts, 'Root', 'type'>>();
  readonly name = input<Option<typeof pinInputParts, 'Root', 'name'>>();
  /** With a name: the form is not sent while it is empty. */
  readonly required = input<
    Option<typeof pinInputParts, 'Root', 'required'>,
    Flag<typeof pinInputParts, 'Root', 'required'>
  >(undefined, { transform: toBoolean });
}

/** One box. Name each with `aria-label`. */
@Directive({
  selector: '[bsPinInputInput]',
})
export class PinInputInput extends Piece {
  protected readonly $of = [pinInputParts, 'Input'] as const;
  readonly index = input.required<
    Option<typeof pinInputParts, 'Input', 'index'>,
    Digits<typeof pinInputParts, 'Input', 'index'>
  >({ transform: toNumber });
}

/** Boxes for a code, one character each, with paste and one-time-code autofill. */
export const PinInput = [PinInputRoot, PinInputInput] as const;
