// Written by `npm run angular`, from `src/components/select`.
import { Component, Directive, input, output } from '@angular/core';
import { selectParts } from '../../components/select/describe.js';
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
  selector: '[bsSelect]',
  providers: provides(() => SelectRoot, 'Select'),
})
export class SelectRoot extends Piece {
  protected readonly $of = [selectParts, 'Root'] as const;
  readonly defaultValue = input<Option<typeof selectParts, 'Root', 'defaultValue'>>();
  readonly valueChange = output<Told<typeof selectParts, 'Root', 'onValueChange'>>();
  readonly defaultOpen = input<
    Option<typeof selectParts, 'Root', 'defaultOpen'>,
    Flag<typeof selectParts, 'Root', 'defaultOpen'>
  >(undefined, { transform: toBoolean });
  readonly openChange = output<Told<typeof selectParts, 'Root', 'onOpenChange'>>();
  readonly placement = input<Option<typeof selectParts, 'Root', 'placement'>>();
  readonly offset = input<Option<typeof selectParts, 'Root', 'offset'>, Digits<typeof selectParts, 'Root', 'offset'>>(
    undefined,
    { transform: toNumber },
  );
  readonly value = input<Option<typeof selectParts, 'Root', 'value'>>();
  readonly open = input<Option<typeof selectParts, 'Root', 'open'>, Flag<typeof selectParts, 'Root', 'open'>>(
    undefined,
    { transform: toBoolean },
  );
  readonly disabled = input<
    Option<typeof selectParts, 'Root', 'disabled'>,
    Flag<typeof selectParts, 'Root', 'disabled'>
  >(undefined, { transform: toBoolean });
  readonly required = input<
    Option<typeof selectParts, 'Root', 'required'>,
    Flag<typeof selectParts, 'Root', 'required'>
  >(undefined, { transform: toBoolean });
  readonly name = input<Option<typeof selectParts, 'Root', 'name'>>();
}

@Directive({
  selector: '[bsSelectTrigger]',
})
export class SelectTrigger extends Piece {
  protected readonly $of = [selectParts, 'Trigger'] as const;
}

/** The chosen option's text, or `placeholder`. */
@Component({
  selector: '[bsSelectValue]',
  template: INSIDE,
  imports: [PARTS_OF_INNER],
})
export class SelectValue extends Filled {
  protected readonly $of = [selectParts, 'Value'] as const;
  readonly placeholder = input<Option<typeof selectParts, 'Value', 'placeholder'>>();
}

/** The list, in the page body. It stays in the page while closed, `hidden`, so that the trigger can show the chosen option's text; style the open state with `data-state`. */
@Directive({
  selector: '[bsSelectContent]',
})
export class SelectContent extends Leaving {
  protected readonly $of = [selectParts, 'Content'] as const;
}

@Directive({
  selector: '[bsSelectItem]',
})
export class SelectItem extends Piece {
  protected readonly $of = [selectParts, 'Item'] as const;
  readonly value = input.required<Option<typeof selectParts, 'Item', 'value'>>();
  readonly disabled = input<
    Option<typeof selectParts, 'Item', 'disabled'>,
    Flag<typeof selectParts, 'Item', 'disabled'>
  >(undefined, { transform: toBoolean });
}

/** A button that opens a list to choose from. */
export const Select = [SelectRoot, SelectTrigger, SelectValue, SelectContent, SelectItem] as const;
