# Splitter

Two panels with a divider you can drag.

```tsx
<Splitter.Root defaultSize={30} min={15} max={70} onSizeChange={save}>
  <Splitter.Panel>List</Splitter.Panel>
  <Splitter.Handle aria-label="Resize list" />
  <Splitter.Panel>Detail</Splitter.Panel>
</Splitter.Root>
```

Give the handle a width in your CSS, and `touch-action: none` so that touch can drag it. Arrows move by `step`, Home and End go to the limits, Enter collapses and restores. `createSplitter()` holds the size in percent. The first panel on the page is the one `size` applies to.

## Keys

| Key | Does |
| --- | --- |
| arrows along the split | moves the handle by `step` |
| Home, End | the limits |
| Enter | collapses or restores the first panel |

Left and Right swap in right-to-left.
