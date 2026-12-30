# VirtualList

A long list that keeps only what shows in the page, so that thousands of rows stay fast. A few hundred rows need no such list.

```tsx live height=290
import { VirtualList } from '@brishstack/primitives/virtual-list';

const customers = Array.from(
  { length: 10_000 },
  (_, index) => `Customer ${index + 1}`,
);

export default () => (
  <VirtualList
    count={customers.length}
    itemSize={32}
    height={224}
    aria-label="Customers"
    class="w-full max-w-xs border border-line px-3"
  >
    {(index) => customers[index]}
  </VirtualList>
);
```

The classes are only an example: the list has no border or width of its own.

`overscan` is how many rows are kept on each side of what shows (3). Item heights are given (a number, or a function of the index), not measured. Rows that scroll away are removed, so focus inside them is lost and the browser's find-in-page cannot see them. `createVirtualizer()` gives the range for your own markup.

## Keys

| Key | Does |
| --- | --- |
| arrows, PageUp, PageDown, Home, End | scrolls, as the browser does |

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Options

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `itemSize` | `number` or `(index) => number` | needed | The height of an item, in pixels: one number, or a function that gives it for each index. |
| `overscan` | `number` | `3` | How many more items are kept above and below. |
| `count` | `number` | needed | How many items there are. |
| `height` | `number` | needed | The height of the box, in pixels. |
| `children` | `(index) => elements` | needed | Draws one item. It gets the index. |

It draws `div`, and takes all that this element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| a `div` in it |  | `role="list"`, `aria-label`, `aria-labelledby` |
| a `div` in it |  | `role="listitem"`, `aria-posinset`, `aria-setsize` |
