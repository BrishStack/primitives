// Written by `npm run angular`, from `src/components/tooltip`.
import { Directive, input, output } from '@angular/core';
import { tooltipParts } from '../../components/tooltip/describe.js';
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
  selector: '[bsTooltip]',
  providers: provides(() => TooltipRoot, 'Tooltip'),
})
export class TooltipRoot extends Piece {
  protected readonly $of = [tooltipParts, 'Root'] as const;
  readonly defaultOpen = input<
    Option<typeof tooltipParts, 'Root', 'defaultOpen'>,
    Flag<typeof tooltipParts, 'Root', 'defaultOpen'>
  >(undefined, { transform: toBoolean });
  readonly openChange = output<Told<typeof tooltipParts, 'Root', 'onOpenChange'>>();
  /** How long to hover before it opens, in ms. Default 700. */
  readonly openDelay = input<
    Option<typeof tooltipParts, 'Root', 'openDelay'>,
    Digits<typeof tooltipParts, 'Root', 'openDelay'>
  >(undefined, { transform: toNumber });
  /** How long after the pointer leaves it closes, in ms. Default 300. */
  readonly closeDelay = input<
    Option<typeof tooltipParts, 'Root', 'closeDelay'>,
    Digits<typeof tooltipParts, 'Root', 'closeDelay'>
  >(undefined, { transform: toNumber });
  /** Default `'top'`. */
  readonly placement = input<Option<typeof tooltipParts, 'Root', 'placement'>>();
  /** The gap to the trigger. Default 0. */
  readonly offset = input<Option<typeof tooltipParts, 'Root', 'offset'>, Digits<typeof tooltipParts, 'Root', 'offset'>>(
    undefined,
    { transform: toNumber },
  );
  readonly disabled = input<
    Option<typeof tooltipParts, 'Root', 'disabled'>,
    Flag<typeof tooltipParts, 'Root', 'disabled'>
  >(undefined, { transform: toBoolean });
  /** Default: the trigger's computed direction. */
  readonly dir = input<Option<typeof tooltipParts, 'Root', 'dir'>>();
  readonly open = input<Option<typeof tooltipParts, 'Root', 'open'>, Flag<typeof tooltipParts, 'Root', 'open'>>(
    undefined,
    { transform: toBoolean },
  );
}

@Directive({
  selector: '[bsTooltipProvider]',
  providers: provides(() => TooltipProvider, 'Tooltip.Provider'),
})
export class TooltipProvider extends Piece {
  protected readonly $of = [tooltipParts, 'Provider'] as const;
  /** Default 700. */
  readonly openDelay = input<
    Option<typeof tooltipParts, 'Provider', 'openDelay'>,
    Digits<typeof tooltipParts, 'Provider', 'openDelay'>
  >(undefined, { transform: toNumber });
  /** Default 300. */
  readonly closeDelay = input<
    Option<typeof tooltipParts, 'Provider', 'closeDelay'>,
    Digits<typeof tooltipParts, 'Provider', 'closeDelay'>
  >(undefined, { transform: toNumber });
  /** After a tooltip closes, the next one opens at once within this time. Default 300. */
  readonly skipDelay = input<
    Option<typeof tooltipParts, 'Provider', 'skipDelay'>,
    Digits<typeof tooltipParts, 'Provider', 'skipDelay'>
  >(undefined, { transform: toNumber });
}

@Directive({
  selector: '[bsTooltipTrigger]',
})
export class TooltipTrigger extends Piece {
  protected readonly $of = [tooltipParts, 'Trigger'] as const;
}

@Directive({
  selector: '[bsTooltipContent]',
})
export class TooltipContent extends Leaving {
  protected readonly $of = [tooltipParts, 'Content'] as const;
}

/** The parts of a tooltip. `Provider` is optional, and shares delays between tooltips. */
export const Tooltip = [TooltipRoot, TooltipProvider, TooltipTrigger, TooltipContent] as const;
