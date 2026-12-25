# Pagination

Numbered pages with previous and next, for a long list that is cut in parts, such as search results.

```tsx live
import { signal } from '@brishstack/js';
import { Pagination } from '@brishstack/primitives/pagination';

const button =
  'btn btn-sm btn-ghost data-disabled:opacity-50 data-[state=active]:bg-soft';

export default () => {
  const [page, setPage] = signal(1);

  return (
    <div class="grid justify-items-center gap-3">
      <Pagination.Root
        count={9}
        page={page()}
        onPageChange={setPage}
        aria-label="Results"
        class="flex flex-wrap justify-center gap-1"
      >
        <Pagination.Previous class={button}>Previous</Pagination.Previous>
        <Pagination.Items>
          {(number) => (
            <Pagination.Item
              page={number}
              aria-label={`Page ${number}`}
              class={button}
            >
              {number}
            </Pagination.Item>
          )}
        </Pagination.Items>
        <Pagination.Next class={button}>Next</Pagination.Next>
      </Pagination.Root>
      <p role="status">Page {page()} of 9</p>
    </div>
  );
};
```

The classes are only an example: the parts have no styles of their own.

The current page has `aria-current="page"`; at the ends, `Previous` and `Next` do nothing. `siblings` is how many pages show on each side of the current one (1). `createPagination({ count })` returns `page()`, `setPage()` and `items()`, where `'gap'` marks a run left out.

To give each page its own address, render links:

```tsx
import { Pagination } from '@brishstack/primitives/pagination';

export const PageLink = (props: { page: number }) => (
  <Pagination.Item
    as="a"
    {...{ href: `?page=${props.page}` }}
    page={props.page}
  >
    {props.page}
  </Pagination.Item>
);
```

## Keys

| Key | Does |
| --- | --- |
| Enter, Space | goes to that page |

Each button is its own tab stop.

A previous or next button with nowhere to go is marked `aria-disabled` and `data-disabled` rather than `disabled`, so it keeps the focus. Style it with `[data-disabled]`.
