# Pagination

Numbered pages with previous and next.

```tsx
<Pagination.Root count={20} onPageChange={load} aria-label="Results">
  <Pagination.Previous>Previous</Pagination.Previous>
  <Pagination.Items>{(page) => <Pagination.Item page={page}>{page}</Pagination.Item>}</Pagination.Items>
  <Pagination.Next>Next</Pagination.Next>
</Pagination.Root>
```

The current page has `aria-current="page"`; the ends are disabled. `createPagination({ count })` returns `page()`, `setPage()` and `items()`, where `'gap'` marks a run left out.

To give each page its own address, render links: `<Pagination.Item as="a" href={`?page=${page}`} page={page}>`.

## Keys

| Key | Does |
| --- | --- |
| Enter, Space | goes to that page |

Each button is its own tab stop. Previous and Next stay focusable at the ends, marked `aria-disabled`.

A previous or next button with nowhere to go is marked `aria-disabled` and `data-disabled` rather than `disabled`, so it keeps the focus. Style it with `[data-disabled]`.
