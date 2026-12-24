import { createContext, For, type Renderable, splitProps, useContext } from '@brishstack/js';
import { composeHandlers } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createPagination, type PaginationApi, type PaginationOptions } from './create-pagination.js';

const PaginationContext = createContext<PaginationApi | undefined>(undefined);

function usePagination(): PaginationApi {
  const api = useContext(PaginationContext);
  if (!api) throw new Error('@brishstack/primitives: a Pagination part must be used inside <Pagination.Root>.');
  return api;
}

export type PaginationRootProps = PartProps<'nav'> &
  Omit<PaginationOptions, 'count' | 'page'> & { count: number; page?: number | undefined };

function Root(props: PaginationRootProps): Renderable {
  const [own, rest] = splitProps(props, ['count', 'page', 'defaultPage', 'onPageChange', 'siblings', 'children']);
  const api = createPagination({
    count: () => own.count,
    page: () => own.page,
    defaultPage: own.defaultPage,
    onPageChange: (page) => own.onPageChange?.(page),
    get siblings() {
      return own.siblings;
    },
  });
  return (
    <PaginationContext.Provider value={api}>
      <Polymorphic tag="nav" {...rest}>
        {own.children}
      </Polymorphic>
    </PaginationContext.Provider>
  );
}

/** The page numbers to show: `children(page)` for each, and a hidden ellipsis for gaps. */
function Items(props: { children: (page: number) => Renderable }): Renderable {
  const api = usePagination();
  return (
    <For each={api.items()}>
      {(item) => (item === 'gap' ? <span aria-hidden="true">…</span> : props.children(item))}
    </For>
  );
}

function PageButton(props: PartProps<'button'> & { act: () => void; off?: boolean; current?: boolean }): Renderable {
  const [own, rest] = splitProps(props, ['act', 'off', 'current', 'onClick']);
  return (
    <Polymorphic
      tag="button"
      type={props.as === 'a' ? undefined : 'button'}
      // Not `disabled`, which would drop the focus of the person who just pressed it.
      aria-disabled={own.off ? 'true' : undefined}
      data-disabled={own.off ? '' : undefined}
      aria-current={own.current ? 'page' : undefined}
      data-state={own.current ? 'active' : undefined}
      {...rest}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, () => !own.off && own.act())}
    />
  );
}

function Item(props: PartProps<'button'> & { page: number }): Renderable {
  const api = usePagination();
  const [own, rest] = splitProps(props, ['page']);
  return <PageButton {...rest} current={api.page() === own.page} act={() => api.setPage(own.page)} />;
}

function Previous(props: PartProps<'button'>): Renderable {
  const api = usePagination();
  return <PageButton {...props} off={api.page() <= 1} act={api.previous} />;
}

function Next(props: PartProps<'button'>): Renderable {
  const api = usePagination();
  return <PageButton {...props} off={api.page() >= api.count()} act={api.next} />;
}

/** Page numbers with previous and next. Name `Root` with `aria-label`. */
export const Pagination = { Root, Items, Item, Previous, Next };
