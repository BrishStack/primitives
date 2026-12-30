import { describe, part } from '../../internal/describe.js';
import type { TooltipRootOptions } from '../tooltip/describe.js';
import { createHoverCard, type HoverCardApi } from './create-hover-card.js';

/** A card that previews a link on hover. */
export const hoverCardParts = describe<TooltipRootOptions>()({
  name: 'HoverCard',
  create: createHoverCard,
  live: ['open'],
  parts: {
    Trigger: part('a', (card: HoverCardApi) => ({ props: card.getTriggerProps() })),
    /** A preview for sighted users. Everything in it must also be reachable by following the trigger. */
    Content: part(
      'div',
      (card: HoverCardApi) => ({ props: card.getContentProps(), when: () => card.open(), leaves: true }),
      { portal: true, yields: ['dir'] },
    ),
  },
});
