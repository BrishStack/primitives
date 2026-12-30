import type { Renderable } from '@brishstack/js';
import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { type VirtualListOptions, virtualListParts } from '../../../components/virtual-list/describe.js';

export type VirtualListProps = Omit<PartProps<'div'>, 'children'> &
  Omit<VirtualListOptions, 'children'> & { children: (index: number) => Renderable };

/** A long list that keeps only what shows in the page. Name it with `aria-label`. */
export const VirtualList = brishParts(virtualListParts).Root;
