import { describe, each, part } from '../../internal/describe.js';
import { createPagination, type PaginationApi, type PaginationOptions } from './create-pagination.js';

export type PaginationRootOptions = Omit<PaginationOptions, 'count' | 'page'> & {
  /** How many pages. */
  count: number;
  page?: number | undefined;
};

/** Page numbers with previous and next. Name `Root` with `aria-label`. */
export const paginationParts = describe<PaginationRootOptions>()({
  name: 'Pagination',
  create: createPagination,
  live: ['count', 'page'],
  root: part('nav', (_: PaginationApi, __: PaginationRootOptions) => ({}), {
    own: ['count', 'page', 'defaultPage', 'onPageChange', 'siblings'],
  }),
  parts: {
    /** The page numbers to show: `children(page)` for each, and a hidden ellipsis for gaps. */
    Items: part('', (pages: PaginationApi, user: { children: (page: number) => unknown }) => ({
      inside: [
        each(
          pages.items,
          (item) =>
            item === 'gap'
              ? { tag: 'span' as const, props: { 'aria-hidden': 'true' as const }, inside: ['…'] }
              : { content: () => user.children(item) },
          (item, at) => (item === 'gap' ? `gap-${at}` : String(item)),
        ),
      ],
    })),
    Item: part(
      'button',
      (pages: PaginationApi, user: { page: number }) => ({ props: pages.getItemProps(() => user.page) }),
      { own: ['page'], yields: ['aria-current', 'data-state'] },
    ),
    Previous: part('button', (pages: PaginationApi) => ({ props: pages.getPreviousProps() }), {
      yields: ['aria-disabled', 'data-disabled'],
    }),
    Next: part('button', (pages: PaginationApi) => ({ props: pages.getNextProps() }), {
      yields: ['aria-disabled', 'data-disabled'],
    }),
  },
});
