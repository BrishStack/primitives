// Written by `npm run angular`, from `src/components/dialog`.
import { Directive, input, output } from '@angular/core';
import { dialogParts } from '../../components/dialog/describe.js';
import { type Flag, Leaving, type Option, Piece, type Told, provides, toBoolean } from './make.js';

@Directive({
  selector: '[bsDialog]',
  providers: provides(() => DialogRoot, 'Dialog'),
})
export class DialogRoot extends Piece {
  protected readonly $of = [dialogParts, 'Root'] as const;
  readonly defaultOpen = input<
    Option<typeof dialogParts, 'Root', 'defaultOpen'>,
    Flag<typeof dialogParts, 'Root', 'defaultOpen'>
  >(undefined, { transform: toBoolean });
  readonly openChange = output<Told<typeof dialogParts, 'Root', 'onOpenChange'>>();
  /** Trap focus, lock page scroll and hide the page behind. Default: yes. */
  readonly modal = input<Option<typeof dialogParts, 'Root', 'modal'>, Flag<typeof dialogParts, 'Root', 'modal'>>(
    undefined,
    { transform: toBoolean },
  );
  /** Default: yes. */
  readonly closeOnEscape = input<
    Option<typeof dialogParts, 'Root', 'closeOnEscape'>,
    Flag<typeof dialogParts, 'Root', 'closeOnEscape'>
  >(undefined, { transform: toBoolean });
  /** Default: yes. */
  readonly closeOnOutsidePress = input<
    Option<typeof dialogParts, 'Root', 'closeOnOutsidePress'>,
    Flag<typeof dialogParts, 'Root', 'closeOnOutsidePress'>
  >(undefined, { transform: toBoolean });
  /** Text the dialog adds itself. */
  readonly labels = input<Option<typeof dialogParts, 'Root', 'labels'>>();
  /** Before focus moves in. `event.preventDefault()` leaves focus where it is. */
  readonly openAutoFocus = output<Told<typeof dialogParts, 'Root', 'onOpenAutoFocus'>>();
  /** Before focus returns to the trigger. `event.preventDefault()` leaves focus where it is. */
  readonly closeAutoFocus = output<Told<typeof dialogParts, 'Root', 'onCloseAutoFocus'>>();
  /** Escape was pressed. `event.preventDefault()` keeps the dialog open. */
  readonly escapeKeyDown = output<Told<typeof dialogParts, 'Root', 'onEscapeKeyDown'>>();
  /** A press landed outside. `event.preventDefault()` keeps the dialog open. */
  readonly pointerDownOutside = output<Told<typeof dialogParts, 'Root', 'onPointerDownOutside'>>();
  /** Warn in development when there is no Title. Default: yes. A popover does not need one. */
  readonly requireTitle = input<
    Option<typeof dialogParts, 'Root', 'requireTitle'>,
    Flag<typeof dialogParts, 'Root', 'requireTitle'>
  >(undefined, { transform: toBoolean });
  /** The open state, when you own it. */
  readonly open = input<Option<typeof dialogParts, 'Root', 'open'>, Flag<typeof dialogParts, 'Root', 'open'>>(
    undefined,
    { transform: toBoolean },
  );
}

@Directive({
  selector: '[bsDialogTrigger]',
})
export class DialogTrigger extends Piece {
  protected readonly $of = [dialogParts, 'Trigger'] as const;
}

@Directive({
  selector: '[bsDialogOverlay]',
})
export class DialogOverlay extends Leaving {
  protected readonly $of = [dialogParts, 'Overlay'] as const;
}

@Directive({
  selector: '[bsDialogContent]',
})
export class DialogContent extends Leaving {
  protected readonly $of = [dialogParts, 'Content'] as const;
}

@Directive({
  selector: '[bsDialogTitle]',
})
export class DialogTitle extends Piece {
  protected readonly $of = [dialogParts, 'Title'] as const;
}

@Directive({
  selector: '[bsDialogDescription]',
})
export class DialogDescription extends Piece {
  protected readonly $of = [dialogParts, 'Description'] as const;
}

@Directive({
  selector: '[bsDialogClose]',
})
export class DialogClose extends Piece {
  protected readonly $of = [dialogParts, 'Close'] as const;
}

/** The parts of a dialog: `Root` owns the state, and the others read it. */
export const Dialog = [
  DialogRoot,
  DialogTrigger,
  DialogOverlay,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
] as const;
