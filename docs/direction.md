# DirectionProvider

Sets the writing direction of part of a page.

```tsx
<DirectionProvider dir="rtl">
  <App />
</DirectionProvider>
```

It renders an element with `dir`, so layout and keyboard rules follow. Content moved to the end of the page copies the direction of its trigger; with no trigger (a dialog opened from code) it takes the provider's. `useDirection()` reads it. If the whole page is right to left, `<html dir="rtl">` is enough and you do not need this.
