// Written by `npm run angular`, from `src/components/focus-scope`.
import { Directive, input, output } from '@angular/core';
import { focusScopeParts } from '../../components/focus-scope/describe.js';
import { type Flag, type Option, Piece, type Told, provides, toBoolean } from './make.js';

/** Moves focus into its element when it mounts, optionally traps it there, and gives it back when it unmounts. */
@Directive({
  selector: '[bsFocusScope]',
  providers: provides(() => FocusScopeRoot, 'FocusScope'),
})
export class FocusScopeRoot extends Piece {
  protected readonly $of = [focusScopeParts, 'Root'] as const;
  /** What to focus first. Default: the first tabbable, or the node itself. */
  readonly initialFocus = input<Option<typeof focusScopeParts, 'Root', 'initialFocus'>>();
  /** Called before focus moves in. `event.preventDefault()` leaves focus where it is. */
  readonly openAutoFocus = output<Told<typeof focusScopeParts, 'Root', 'onOpenAutoFocus'>>();
  /** Called before focus is restored. `event.preventDefault()` leaves focus where it is. */
  readonly closeAutoFocus = output<Told<typeof focusScopeParts, 'Root', 'onCloseAutoFocus'>>();
  /** Keep Tab and focus inside. */
  readonly trapped = input<
    Option<typeof focusScopeParts, 'Root', 'trapped'>,
    Flag<typeof focusScopeParts, 'Root', 'trapped'>
  >(undefined, { transform: toBoolean });
  /** Put focus back where it was when the scope ends. Default: yes. */
  readonly restoreFocus = input<
    Option<typeof focusScopeParts, 'Root', 'restoreFocus'>,
    Flag<typeof focusScopeParts, 'Root', 'restoreFocus'>
  >(undefined, { transform: toBoolean });
}

/** Moves focus into its element when it mounts, optionally traps it there, and gives it back when it unmounts. */
export const FocusScope = [FocusScopeRoot] as const;
