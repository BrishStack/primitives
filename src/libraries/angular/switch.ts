// Written by `npm run angular`, from `src/components/switch`.
import { Directive, input, output } from '@angular/core';
import { switchParts } from '../../components/switch/describe.js';
import { type Flag, type Option, Piece, type Told, provides, toBoolean } from './make.js';

@Directive({
  selector: '[bsSwitch]',
  providers: provides(() => SwitchRoot, 'Switch'),
})
export class SwitchRoot extends Piece {
  protected readonly $of = [switchParts, 'Root'] as const;
  readonly defaultChecked = input<
    Option<typeof switchParts, 'Root', 'defaultChecked'>,
    Flag<typeof switchParts, 'Root', 'defaultChecked'>
  >(undefined, { transform: toBoolean });
  readonly checkedChange = output<Told<typeof switchParts, 'Root', 'onCheckedChange'>>();
  readonly disabled = input<
    Option<typeof switchParts, 'Root', 'disabled'>,
    Flag<typeof switchParts, 'Root', 'disabled'>
  >(undefined, { transform: toBoolean });
  readonly required = input<
    Option<typeof switchParts, 'Root', 'required'>,
    Flag<typeof switchParts, 'Root', 'required'>
  >(undefined, { transform: toBoolean });
  readonly checked = input<Option<typeof switchParts, 'Root', 'checked'>, Flag<typeof switchParts, 'Root', 'checked'>>(
    undefined,
    { transform: toBoolean },
  );
  readonly name = input<Option<typeof switchParts, 'Root', 'name'>>();
  /** What a form sends when checked. Default `'on'`. */
  readonly value = input<Option<typeof switchParts, 'Root', 'value'>>();
}

/** The part that moves. */
@Directive({
  selector: '[bsSwitchThumb]',
})
export class SwitchThumb extends Piece {
  protected readonly $of = [switchParts, 'Thumb'] as const;
}

/** A switch built on a button, with a native input behind it for forms. */
export const Switch = [SwitchRoot, SwitchThumb] as const;
