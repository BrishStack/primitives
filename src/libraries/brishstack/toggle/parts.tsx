import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { type ToggleRootOptions, toggleParts } from '../../../components/toggle/describe.js';

export type ToggleProps = PartProps<'button'> & ToggleRootOptions;

/** A button that stays pressed until pressed again. Name an icon-only one with `aria-label`. */
export const Toggle = brishParts(toggleParts).Root;
