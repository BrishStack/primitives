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
