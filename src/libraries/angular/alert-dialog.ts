// Written by `npm run angular`, from `src/components/alert-dialog`.
import { Directive, input, output } from '@angular/core';
import { alertDialogParts } from '../../components/alert-dialog/describe.js';
import { type Flag, Leaving, type Option, Piece, type Told, provides, toBoolean } from './make.js';

@Directive({
  selector: '[bsAlertDialog]',
  providers: provides(() => AlertDialogRoot, 'Dialog'),
})
export class AlertDialogRoot extends Piece {
  protected readonly $of = [alertDialogParts, 'Root'] as const;
  readonly defaultOpen = input<
    Option<typeof alertDialogParts, 'Root', 'defaultOpen'>,
    Flag<typeof alertDialogParts, 'Root', 'defaultOpen'>
  >(undefined, { transform: toBoolean });
  readonly openChange = output<Told<typeof alertDialogParts, 'Root', 'onOpenChange'>>();
  /** Default: yes. */
  readonly closeOnEscape = input<
    Option<typeof alertDialogParts, 'Root', 'closeOnEscape'>,
    Flag<typeof alertDialogParts, 'Root', 'closeOnEscape'>
  >(undefined, { transform: toBoolean });
  /** Text the dialog adds itself. */
  readonly labels = input<Option<typeof alertDialogParts, 'Root', 'labels'>>();
  /** Before focus moves in. `event.preventDefault()` leaves focus where it is. */
  readonly openAutoFocus = output<Told<typeof alertDialogParts, 'Root', 'onOpenAutoFocus'>>();
  /** Before focus returns to the trigger. `event.preventDefault()` leaves focus where it is. */
  readonly closeAutoFocus = output<Told<typeof alertDialogParts, 'Root', 'onCloseAutoFocus'>>();
  /** Escape was pressed. `event.preventDefault()` keeps the dialog open. */
  readonly escapeKeyDown = output<Told<typeof alertDialogParts, 'Root', 'onEscapeKeyDown'>>();
  /** A press landed outside. `event.preventDefault()` keeps the dialog open. */
  readonly pointerDownOutside = output<Told<typeof alertDialogParts, 'Root', 'onPointerDownOutside'>>();
  /** Warn in development when there is no Title. Default: yes. A popover does not need one. */
  readonly requireTitle = input<
    Option<typeof alertDialogParts, 'Root', 'requireTitle'>,
    Flag<typeof alertDialogParts, 'Root', 'requireTitle'>
  >(undefined, { transform: toBoolean });
  /** The open state, when you own it. */
  readonly open = input<Option<typeof alertDialogParts, 'Root', 'open'>, Flag<typeof alertDialogParts, 'Root', 'open'>>(
    undefined,
    { transform: toBoolean },
  );
}

@Directive({
  selector: '[bsAlertDialogTrigger]',
})
export class AlertDialogTrigger extends Piece {
  protected readonly $of = [alertDialogParts, 'Trigger'] as const;
}

@Directive({
  selector: '[bsAlertDialogOverlay]',
})
export class AlertDialogOverlay extends Leaving {
  protected readonly $of = [alertDialogParts, 'Overlay'] as const;
}

@Directive({
  selector: '[bsAlertDialogContent]',
})
export class AlertDialogContent extends Leaving {
  protected readonly $of = [alertDialogParts, 'Content'] as const;
}

@Directive({
  selector: '[bsAlertDialogTitle]',
})
export class AlertDialogTitle extends Piece {
  protected readonly $of = [alertDialogParts, 'Title'] as const;
}

@Directive({
  selector: '[bsAlertDialogDescription]',
})
export class AlertDialogDescription extends Piece {
  protected readonly $of = [alertDialogParts, 'Description'] as const;
}

/** The safe way out. Focus starts here. */
@Directive({
  selector: '[bsAlertDialogCancel]',
})
export class AlertDialogCancel extends Piece {
  protected readonly $of = [alertDialogParts, 'Cancel'] as const;
}

/** Does the thing, then closes. Call `preventDefault()` in `onClick` to keep the dialog open. */
@Directive({
  selector: '[bsAlertDialogAction]',
})
export class AlertDialogAction extends Piece {
  protected readonly $of = [alertDialogParts, 'Action'] as const;
}

/** The parts of an alert dialog. There is no `Close`: the user picks `Cancel` or `Action`. */
export const AlertDialog = [
  AlertDialogRoot,
  AlertDialogTrigger,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogAction,
] as const;
