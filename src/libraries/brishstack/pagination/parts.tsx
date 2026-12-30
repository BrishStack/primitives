import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { type PaginationRootOptions, paginationParts } from '../../../components/pagination/describe.js';

export type PaginationRootProps = PartProps<'nav'> & PaginationRootOptions;

/** Page numbers with previous and next. Name `Root` with `aria-label`. */
export const Pagination = brishParts(paginationParts);
