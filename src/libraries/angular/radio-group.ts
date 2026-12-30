// Written by `npm run angular`, from `src/components/radio-group`.
import { Directive, input, output } from '@angular/core';
import { radioGroupParts } from '../../components/radio-group/describe.js';
import { type Flag, Leaving, type Option, Piece, type Told, provides, toBoolean } from './make.js';

@Directive({
  selector: '[bsRadioGroup]',
  providers: provides(() => RadioGroupRoot, 'RadioGroup'),
})
export class RadioGroupRoot extends Piece {
  protected readonly $of = [radioGroupParts, 'Root'] as const;
  readonly defaultValue = input<Option<typeof radioGroupParts, 'Root', 'defaultValue'>>();
  readonly valueChange = output<Told<typeof radioGroupParts, 'Root', 'onValueChange'>>();
  readonly disabled = input<
    Option<typeof radioGroupParts, 'Root', 'disabled'>,
    Flag<typeof radioGroupParts, 'Root', 'disabled'>
  >(undefined, { transform: toBoolean });
  readonly required = input<
    Option<typeof radioGroupParts, 'Root', 'required'>,
    Flag<typeof radioGroupParts, 'Root', 'required'>
  >(undefined, { transform: toBoolean });
  readonly orientation = input<Option<typeof radioGroupParts, 'Root', 'orientation'>>();
  readonly loop = input<Option<typeof radioGroupParts, 'Root', 'loop'>, Flag<typeof radioGroupParts, 'Root', 'loop'>>(
    undefined,
    { transform: toBoolean },
  );
  readonly value = input<Option<typeof radioGroupParts, 'Root', 'value'>>();
  readonly name = input<Option<typeof radioGroupParts, 'Root', 'name'>>();
}

@Directive({
  selector: '[bsRadioGroupItem]',
  providers: provides(() => RadioGroupItem, 'RadioGroup'),
})
export class RadioGroupItem extends Piece {
  protected readonly $of = [radioGroupParts, 'Item'] as const;
  readonly value = input.required<Option<typeof radioGroupParts, 'Item', 'value'>>();
  readonly disabled = input<
    Option<typeof radioGroupParts, 'Item', 'disabled'>,
    Flag<typeof radioGroupParts, 'Item', 'disabled'>
  >(undefined, { transform: toBoolean });
}

/** Rendered only in the checked item. */
@Directive({
  selector: '[bsRadioGroupIndicator]',
})
export class RadioGroupIndicator extends Leaving {
  protected readonly $of = [radioGroupParts, 'Indicator'] as const;
}

/** One choice of several. Name the group with `aria-label`. */
export const RadioGroup = [RadioGroupRoot, RadioGroupItem, RadioGroupIndicator] as const;
