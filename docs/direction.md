# DirectionProvider

Sets the writing direction of part of a page.

```tsx
<DirectionProvider dir="rtl">
  <App />
</DirectionProvider>
```

It renders an element with `dir`, so layout and keyboard rules follow. Content moved to the end of the page copies the direction of its trigger; with no trigger (a dialog opened from code) it takes the provider's. `useDirection()` reads it.

`locale` sets the default for the dates and numbers inside (Calendar, DateField, TimeField, DatePicker, NumberInput, Carousel). A part's own `locale` wins.

```tsx
<DirectionProvider dir="ltr" locale="bn-BD">
```
 If the whole page is right to left, `<html dir="rtl">` is enough and you do not need this.

## Keys

None: it takes no focus.
