// Written by `npm run angular`, from `src/components/hover-card`.
import { Directive, input, output } from '@angular/core';
import { hoverCardParts } from '../../components/hover-card/describe.js';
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
  selector: '[bsHoverCard]',
  providers: provides(() => HoverCardRoot, 'HoverCard'),
})
export class HoverCardRoot extends Piece {
  protected readonly $of = [hoverCardParts, 'Root'] as const;
  readonly defaultOpen = input<
    Option<typeof hoverCardParts, 'Root', 'defaultOpen'>,
    Flag<typeof hoverCardParts, 'Root', 'defaultOpen'>
  >(undefined, { transform: toBoolean });
  readonly openChange = output<Told<typeof hoverCardParts, 'Root', 'onOpenChange'>>();
  /** How long to hover before it opens, in ms. Default 700. */
  readonly openDelay = input<
    Option<typeof hoverCardParts, 'Root', 'openDelay'>,
    Digits<typeof hoverCardParts, 'Root', 'openDelay'>
  >(undefined, { transform: toNumber });
  /** How long after the pointer leaves it closes, in ms. Default 300. */
  readonly closeDelay = input<
    Option<typeof hoverCardParts, 'Root', 'closeDelay'>,
    Digits<typeof hoverCardParts, 'Root', 'closeDelay'>
  >(undefined, { transform: toNumber });
  /** Default `'top'`. */
  readonly placement = input<Option<typeof hoverCardParts, 'Root', 'placement'>>();
  /** The gap to the trigger. Default 0. */
  readonly offset = input<
    Option<typeof hoverCardParts, 'Root', 'offset'>,
    Digits<typeof hoverCardParts, 'Root', 'offset'>
  >(undefined, { transform: toNumber });
  readonly disabled = input<
    Option<typeof hoverCardParts, 'Root', 'disabled'>,
    Flag<typeof hoverCardParts, 'Root', 'disabled'>
  >(undefined, { transform: toBoolean });
  /** Default: the trigger's computed direction. */
  readonly dir = input<Option<typeof hoverCardParts, 'Root', 'dir'>>();
  readonly open = input<Option<typeof hoverCardParts, 'Root', 'open'>, Flag<typeof hoverCardParts, 'Root', 'open'>>(
    undefined,
    { transform: toBoolean },
  );
}

@Directive({
  selector: '[bsHoverCardTrigger]',
})
export class HoverCardTrigger extends Piece {
  protected readonly $of = [hoverCardParts, 'Trigger'] as const;
}

/** A preview for sighted users. Everything in it must also be reachable by following the trigger. */
@Directive({
  selector: '[bsHoverCardContent]',
})
export class HoverCardContent extends Leaving {
  protected readonly $of = [hoverCardParts, 'Content'] as const;
}

/** A card that previews a link on hover. */
export const HoverCard = [HoverCardRoot, HoverCardTrigger, HoverCardContent] as const;
