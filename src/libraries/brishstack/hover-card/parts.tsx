import type { Renderable } from '@brishstack/js';
import { brishParts } from '../internal/brish.js';
import type { TooltipRootOptions } from '../../../components/tooltip/describe.js';
import { hoverCardParts } from '../../../components/hover-card/describe.js';

export type HoverCardRootProps = TooltipRootOptions & { children?: Renderable };

/** A card that previews a link on hover. */
export const HoverCard = brishParts(hoverCardParts);
