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

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `Pagination.Root` | `nav` | Knows the page. Give it a name with `aria-label`. |
| `Pagination.Items` | `span` | The page numbers to show: `children(page)` for each, and a hidden ellipsis for gaps. |
| `Pagination.Item` | `button` | The button of one page. |
| `Pagination.Previous` | `button` | To the page before. |
| `Pagination.Next` | `button` | To the page after. |

## Options

### Pagination.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `page` | `number` |  | Which page shows, from `1`, when you keep it. |
| `defaultPage` | `number` | `1` | Which page shows at first. |
| `onPageChange` | `(page) => void` |  | Runs with the number of the page. |
| `siblings` | `number` | `1` | How many pages stand on each side of the one that shows. |
| `count` | `number` | needed | How many pages there are. |

### Pagination.Items

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `children` | `(page) => elements` | needed | Draws one page. It gets the number. |

### Pagination.Item

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `page` | `number` | needed | The number of the page it goes to. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Pagination.Items` |  | `aria-hidden` |
| `Pagination.Item` | `data-disabled`, `data-state="active"` | `aria-disabled`, `aria-current="page"` |
| `Pagination.Previous` | `data-disabled`, `data-state="active"` | `aria-disabled`, `aria-current="page"` |
| `Pagination.Next` | `data-disabled`, `data-state="active"` | `aria-disabled`, `aria-current="page"` |
