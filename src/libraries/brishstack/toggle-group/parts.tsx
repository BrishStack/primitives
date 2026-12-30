import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { type ToggleGroupRootOptions, toggleGroupParts } from '../../../components/toggle-group/describe.js';

export type ToggleGroupRootProps = PartProps<'div'> & ToggleGroupRootOptions;

/** Related toggle buttons. Name the group with `aria-label`. */
export const ToggleGroup = brishParts(toggleGroupParts);
