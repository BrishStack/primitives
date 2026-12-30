import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { timeFieldParts, type TimeFieldRootOptions } from './describe.js';

export type TimeFieldRootProps = Omit<PartProps<'div'>, 'children'> & TimeFieldRootOptions;

/** A time typed part by part. Name it with `aria-label`. */
export const TimeField = brishParts(timeFieldParts);
