import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { type TreeViewRootOptions, treeViewParts } from '../../../components/tree-view/describe.js';

export type TreeViewRootProps = PartProps<'ul'> & TreeViewRootOptions;

/** A list that nests. Name `Root` with `aria-label`. */
export const TreeView = brishParts(treeViewParts);
