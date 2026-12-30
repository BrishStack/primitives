import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { dateFieldParts, type DateFieldRootOptions } from '../../../components/date-field/describe.js';

export type DateFieldRootProps = Omit<PartProps<'div'>, 'children'> & DateFieldRootOptions;

/** A date typed part by part, in the locale's order. Name it with `aria-label`. */
export const DateField = brishParts(dateFieldParts);
