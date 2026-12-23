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
