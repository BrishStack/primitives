import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { type RadioGroupRootOptions, radioGroupParts } from '../../../components/radio-group/describe.js';

export type RadioGroupRootProps = PartProps<'div'> & RadioGroupRootOptions;

/** One choice of several. Name the group with `aria-label`. */
export const RadioGroup = brishParts(radioGroupParts);
