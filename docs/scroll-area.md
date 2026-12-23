# ScrollArea

A box that scrolls and can be scrolled from the keyboard.

```tsx
<ScrollArea aria-label="Terms" style="max-height: 20rem">
  {terms}
</ScrollArea>
```

It uses the browser's own scrollbars. With `aria-label` or `aria-labelledby` it is also a region.

## Keys

| Key | Does |
| --- | --- |
| arrows, PageUp, PageDown, Home, End, Space | scrolls, as the browser does |
