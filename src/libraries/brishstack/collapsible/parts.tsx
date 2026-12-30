import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { type CollapsibleRootOptions, collapsibleParts } from '../../../components/collapsible/describe.js';

export type CollapsibleRootProps = PartProps<'div'> & CollapsibleRootOptions;

/** A section that shows and hides: `Root`, its `Trigger`, and the `Content`. */
export const Collapsible = brishParts(collapsibleParts);
