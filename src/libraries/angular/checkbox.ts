// Written by `npm run angular`, from `src/components/checkbox`.
import { Directive, input, output } from '@angular/core';
import { checkboxParts } from '../../components/checkbox/describe.js';
import { type Flag, Leaving, type Option, Piece, type Told, provides, toBoolean } from './make.js';

@Directive({
  selector: '[bsCheckbox]',
  providers: provides(() => CheckboxRoot, 'Checkbox'),
})
export class CheckboxRoot extends Piece {
  protected readonly $of = [checkboxParts, 'Root'] as const;
  readonly defaultChecked = input<Option<typeof checkboxParts, 'Root', 'defaultChecked'>>();
  readonly checkedChange = output<Told<typeof checkboxParts, 'Root', 'onCheckedChange'>>();
  readonly disabled = input<
    Option<typeof checkboxParts, 'Root', 'disabled'>,
    Flag<typeof checkboxParts, 'Root', 'disabled'>
  >(undefined, { transform: toBoolean });
  readonly required = input<
    Option<typeof checkboxParts, 'Root', 'required'>,
    Flag<typeof checkboxParts, 'Root', 'required'>
  >(undefined, { transform: toBoolean });
  /** The state, when you own it. `'indeterminate'` is neither checked nor unchecked. */
  readonly checked = input<Option<typeof checkboxParts, 'Root', 'checked'>>();
  /** Give a name to take part in a form. */
  readonly name = input<Option<typeof checkboxParts, 'Root', 'name'>>();
  /** What a form sends when checked. Default `'on'`. */
  readonly value = input<Option<typeof checkboxParts, 'Root', 'value'>>();
}

/** Rendered only while the checkbox is checked or mixed: put the tick or the dash here. */
@Directive({
  selector: '[bsCheckboxIndicator]',
})
export class CheckboxIndicator extends Leaving {
  protected readonly $of = [checkboxParts, 'Indicator'] as const;
}

/** A checkbox built on a button, with a native input behind it for forms. */
export const Checkbox = [CheckboxRoot, CheckboxIndicator] as const;
