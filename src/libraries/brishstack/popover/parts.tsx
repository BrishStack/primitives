import type { Renderable } from '@brishstack/js';
import { brishParts } from '../internal/brish.js';
import { type PopoverRootOptions, popoverParts } from '../../../components/popover/describe.js';

export type PopoverRootProps = PopoverRootOptions & { children?: Renderable };

/** The parts of a popover. `Trigger` and `Close` are a dialog's. */
export const Popover = brishParts(popoverParts);
