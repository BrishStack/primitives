// Written by `npm run angular`, from `src/components/toggle`.
import { Directive, input, output } from '@angular/core';
import { toggleParts } from '../../components/toggle/describe.js';
import { type Flag, type Option, Piece, type Told, provides, toBoolean } from './make.js';

/** A button that stays pressed until pressed again. Name an icon-only one with `aria-label`. */
@Directive({
  selector: '[bsToggle]',
  providers: provides(() => ToggleRoot, 'Toggle'),
})
export class ToggleRoot extends Piece {
  protected readonly $of = [toggleParts, 'Root'] as const;
  readonly defaultPressed = input<
    Option<typeof toggleParts, 'Root', 'defaultPressed'>,
    Flag<typeof toggleParts, 'Root', 'defaultPressed'>
  >(undefined, { transform: toBoolean });
  readonly pressedChange = output<Told<typeof toggleParts, 'Root', 'onPressedChange'>>();
  readonly disabled = input<
    Option<typeof toggleParts, 'Root', 'disabled'>,
    Flag<typeof toggleParts, 'Root', 'disabled'>
  >(undefined, { transform: toBoolean });
  readonly pressed = input<Option<typeof toggleParts, 'Root', 'pressed'>, Flag<typeof toggleParts, 'Root', 'pressed'>>(
    undefined,
    { transform: toBoolean },
  );
}

/** A button that stays pressed until pressed again. Name an icon-only one with `aria-label`. */
export const Toggle = [ToggleRoot] as const;
