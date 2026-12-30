// Written by `npm run angular`, from `src/components/popover`.
import { Directive, input, output } from '@angular/core';
import { popoverParts } from '../../components/popover/describe.js';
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
  selector: '[bsPopover]',
  providers: provides(() => PopoverRoot, 'Dialog'),
})
export class PopoverRoot extends Piece {
  protected readonly $of = [popoverParts, 'Root'] as const;
  readonly defaultOpen = input<
    Option<typeof popoverParts, 'Root', 'defaultOpen'>,
    Flag<typeof popoverParts, 'Root', 'defaultOpen'>
  >(undefined, { transform: toBoolean });
  readonly openChange = output<Told<typeof popoverParts, 'Root', 'onOpenChange'>>();
  /** Trap focus, lock page scroll and hide the page behind. Default: yes. */
  readonly modal = input<Option<typeof popoverParts, 'Root', 'modal'>, Flag<typeof popoverParts, 'Root', 'modal'>>(
    undefined,
    { transform: toBoolean },
  );
  /** Default: yes. */
  readonly closeOnEscape = input<
    Option<typeof popoverParts, 'Root', 'closeOnEscape'>,
    Flag<typeof popoverParts, 'Root', 'closeOnEscape'>
  >(undefined, { transform: toBoolean });
  /** Default: yes. */
  readonly closeOnOutsidePress = input<
    Option<typeof popoverParts, 'Root', 'closeOnOutsidePress'>,
    Flag<typeof popoverParts, 'Root', 'closeOnOutsidePress'>
  >(undefined, { transform: toBoolean });
  /** Text the dialog adds itself. */
  readonly labels = input<Option<typeof popoverParts, 'Root', 'labels'>>();
  /** Before focus moves in. `event.preventDefault()` leaves focus where it is. */
  readonly openAutoFocus = output<Told<typeof popoverParts, 'Root', 'onOpenAutoFocus'>>();
  /** Before focus returns to the trigger. `event.preventDefault()` leaves focus where it is. */
  readonly closeAutoFocus = output<Told<typeof popoverParts, 'Root', 'onCloseAutoFocus'>>();
  /** Escape was pressed. `event.preventDefault()` keeps the dialog open. */
  readonly escapeKeyDown = output<Told<typeof popoverParts, 'Root', 'onEscapeKeyDown'>>();
  /** A press landed outside. `event.preventDefault()` keeps the dialog open. */
  readonly pointerDownOutside = output<Told<typeof popoverParts, 'Root', 'onPointerDownOutside'>>();
  /** Warn in development when there is no Title. Default: yes. A popover does not need one. */
  readonly requireTitle = input<
    Option<typeof popoverParts, 'Root', 'requireTitle'>,
    Flag<typeof popoverParts, 'Root', 'requireTitle'>
  >(undefined, { transform: toBoolean });
  /** The open state, when you own it. */
  readonly open = input<Option<typeof popoverParts, 'Root', 'open'>, Flag<typeof popoverParts, 'Root', 'open'>>(
    undefined,
    { transform: toBoolean },
  );
  /** Which side of the anchor, and how it lines up. Default `'bottom'`. */
  readonly placement = input<Option<typeof popoverParts, 'Root', 'placement'>>();
  /** The gap to the anchor. Default 0. */
  readonly offset = input<Option<typeof popoverParts, 'Root', 'offset'>, Digits<typeof popoverParts, 'Root', 'offset'>>(
    undefined,
    { transform: toNumber },
  );
  /** Switch sides when there is no room. Default on. */
  readonly flip = input<Option<typeof popoverParts, 'Root', 'flip'>, Flag<typeof popoverParts, 'Root', 'flip'>>(
    undefined,
    { transform: toBoolean },
  );
  /** Stay inside the viewport by this much. `false` is off. Default 0. */
  readonly shift = input<Option<typeof popoverParts, 'Root', 'shift'>>();
  /** Default: the anchor's computed direction. */
  readonly dir = input<Option<typeof popoverParts, 'Root', 'dir'>>();
  /** The arrow's size, for its place along the edge. Default 10. */
  readonly arrowSize = input<
    Option<typeof popoverParts, 'Root', 'arrowSize'>,
    Digits<typeof popoverParts, 'Root', 'arrowSize'>
  >(undefined, { transform: toNumber });
}

@Directive({
  selector: '[bsPopoverTrigger]',
})
export class PopoverTrigger extends Piece {
  protected readonly $of = [popoverParts, 'Trigger'] as const;
}

/** Positions the popover against this instead of the trigger. */
@Directive({
  selector: '[bsPopoverAnchor]',
})
export class PopoverAnchor extends Piece {
  protected readonly $of = [popoverParts, 'Anchor'] as const;
}

@Directive({
  selector: '[bsPopoverContent]',
})
export class PopoverContent extends Leaving {
  protected readonly $of = [popoverParts, 'Content'] as const;
}

/** A small pointer at the anchor. It is placed along the edge facing the anchor; style that edge with `data-placement`. */
@Directive({
  selector: '[bsPopoverArrow]',
})
export class PopoverArrow extends Piece {
  protected readonly $of = [popoverParts, 'Arrow'] as const;
}

@Directive({
  selector: '[bsPopoverClose]',
})
export class PopoverClose extends Piece {
  protected readonly $of = [popoverParts, 'Close'] as const;
}

/** The parts of a popover. `Trigger` and `Close` are a dialog's. */
export const Popover = [
  PopoverRoot,
  PopoverTrigger,
  PopoverAnchor,
  PopoverContent,
  PopoverArrow,
  PopoverClose,
] as const;
