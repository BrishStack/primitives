import type { Renderable } from '@brishstack/js';
import { brishParts } from '../internal/brish.js';
import type { TooltipGroupOptions } from '../../../components/tooltip/create-tooltip.js';
import { type TooltipRootOptions, tooltipParts } from '../../../components/tooltip/describe.js';

export type TooltipProviderProps = TooltipGroupOptions & { children?: Renderable };
export type TooltipRootProps = TooltipRootOptions & { children?: Renderable };

/** The parts of a tooltip. `Provider` is optional, and shares delays between tooltips. */
export const Tooltip = brishParts(tooltipParts);
