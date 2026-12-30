// Written by `npm run angular`, from `src/components/combobox`.
import { Directive, input, output } from '@angular/core';
import { comboboxParts } from '../../components/combobox/describe.js';
import {
  type Digits,
  type Flag,
  Leaving,
  type Option,
  Piece,
  type Told,
  provides,
  toBoolean,
  toNumber,
} from './make.js';

@Directive({
  selector: '[bsCombobox]',
  providers: provides(() => ComboboxRoot, 'Combobox'),
})
export class ComboboxRoot extends Piece {
  protected readonly $of = [comboboxParts, 'Root'] as const;
  readonly defaultValue = input<Option<typeof comboboxParts, 'Root', 'defaultValue'>>();
  readonly valueChange = output<Told<typeof comboboxParts, 'Root', 'onValueChange'>>();
  readonly defaultInputValue = input<Option<typeof comboboxParts, 'Root', 'defaultInputValue'>>();
  /** The text as it is typed: filter your items with it. */
  readonly inputValueChange = output<Told<typeof comboboxParts, 'Root', 'onInputValueChange'>>();
  readonly openChange = output<Told<typeof comboboxParts, 'Root', 'onOpenChange'>>();
  readonly placement = input<Option<typeof comboboxParts, 'Root', 'placement'>>();
  readonly offset = input<
    Option<typeof comboboxParts, 'Root', 'offset'>,
    Digits<typeof comboboxParts, 'Root', 'offset'>
  >(undefined, { transform: toNumber });
  readonly value = input<Option<typeof comboboxParts, 'Root', 'value'>>();
  readonly inputValue = input<Option<typeof comboboxParts, 'Root', 'inputValue'>>();
  readonly open = input<Option<typeof comboboxParts, 'Root', 'open'>, Flag<typeof comboboxParts, 'Root', 'open'>>(
    undefined,
    { transform: toBoolean },
  );
  readonly disabled = input<
    Option<typeof comboboxParts, 'Root', 'disabled'>,
    Flag<typeof comboboxParts, 'Root', 'disabled'>
  >(undefined, { transform: toBoolean });
  /** A form is not submitted while nothing is chosen. */
  readonly required = input<
    Option<typeof comboboxParts, 'Root', 'required'>,
    Flag<typeof comboboxParts, 'Root', 'required'>
  >(undefined, { transform: toBoolean });
  readonly name = input<Option<typeof comboboxParts, 'Root', 'name'>>();
}

/** The text field. It keeps focus; the arrows move a highlight through the list. Name it. */
@Directive({
  selector: '[bsComboboxInput]',
})
export class ComboboxInput extends Piece {
  protected readonly $of = [comboboxParts, 'Input'] as const;
}

/** The list, in the page body, `hidden` while closed. */
@Directive({
  selector: '[bsComboboxContent]',
})
export class ComboboxContent extends Leaving {
  protected readonly $of = [comboboxParts, 'Content'] as const;
}

@Directive({
  selector: '[bsComboboxItem]',
})
export class ComboboxItem extends Piece {
  protected readonly $of = [comboboxParts, 'Item'] as const;
  readonly value = input.required<Option<typeof comboboxParts, 'Item', 'value'>>();
  readonly disabled = input<
    Option<typeof comboboxParts, 'Item', 'disabled'>,
    Flag<typeof comboboxParts, 'Item', 'disabled'>
  >(undefined, { transform: toBoolean });
  /** What the input says once it is chosen, when the item shows more than that. */
  readonly textValue = input<Option<typeof comboboxParts, 'Item', 'textValue'>>();
}

/** A field that filters a list to choose from. */
export const Combobox = [ComboboxRoot, ComboboxInput, ComboboxContent, ComboboxItem] as const;
