# VirtualList

A long list that keeps only what shows in the page.

```tsx
<VirtualList count={10000} itemSize={32} height={320} aria-label="Customers">
  {(index) => customers[index].name}
</VirtualList>
```

Item heights are given (a number, or a function of the index), not measured. Rows that scroll away are removed, so focus inside them is lost and the browser's find-in-page cannot see them. `createVirtualizer()` gives the range for your own markup.

## Keys

| Key | Does |
| --- | --- |
| arrows, PageUp, PageDown, Home, End | scrolls, as the browser does |
