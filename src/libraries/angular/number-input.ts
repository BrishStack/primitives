// Written by `npm run angular`, from `src/components/number-input`.
import { Component, Directive, input, output } from '@angular/core';
import { numberInputParts } from '../../components/number-input/describe.js';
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
  selector: '[bsNumberInput]',
  template: INSIDE,
  imports: [PARTS_OF_INNER],
  providers: provides(() => NumberInputRoot, 'NumberInput'),
})
export class NumberInputRoot extends Filled {
  protected readonly $of = [numberInputParts, 'Root'] as const;
  readonly defaultValue = input<
    Option<typeof numberInputParts, 'Root', 'defaultValue'>,
    Digits<typeof numberInputParts, 'Root', 'defaultValue'>
  >(undefined, { transform: toNumber });
  readonly valueChange = output<Told<typeof numberInputParts, 'Root', 'onValueChange'>>();
  readonly min = input<Option<typeof numberInputParts, 'Root', 'min'>, Digits<typeof numberInputParts, 'Root', 'min'>>(
    undefined,
    { transform: toNumber },
  );
  readonly max = input<Option<typeof numberInputParts, 'Root', 'max'>, Digits<typeof numberInputParts, 'Root', 'max'>>(
    undefined,
    { transform: toNumber },
  );
  readonly step = input<
    Option<typeof numberInputParts, 'Root', 'step'>,
    Digits<typeof numberInputParts, 'Root', 'step'>
  >(undefined, { transform: toNumber });
  readonly disabled = input<
    Option<typeof numberInputParts, 'Root', 'disabled'>,
    Flag<typeof numberInputParts, 'Root', 'disabled'>
  >(undefined, { transform: toBoolean });
  /** For the digits and separators. Default: the runtime's. */
  readonly locale = input<Option<typeof numberInputParts, 'Root', 'locale'>>();
  /** The value, when you own it. `null` is empty. */
  readonly value = input<
    Option<typeof numberInputParts, 'Root', 'value'>,
    Digits<typeof numberInputParts, 'Root', 'value'>
  >(undefined, { transform: toNumber });
  readonly name = input<Option<typeof numberInputParts, 'Root', 'name'>>();
}

@Directive({
  selector: '[bsNumberInputInput]',
})
export class NumberInputInput extends Piece {
  protected readonly $of = [numberInputParts, 'Input'] as const;
}

@Directive({
  selector: '[bsNumberInputIncrement]',
})
export class NumberInputIncrement extends Piece {
  protected readonly $of = [numberInputParts, 'Increment'] as const;
}

@Directive({
  selector: '[bsNumberInputDecrement]',
})
export class NumberInputDecrement extends Piece {
  protected readonly $of = [numberInputParts, 'Decrement'] as const;
}

/** A number field with step buttons. Name `Input` and both buttons. */
export const NumberInput = [NumberInputRoot, NumberInputInput, NumberInputIncrement, NumberInputDecrement] as const;
