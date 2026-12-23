# DateField

A date typed part by part, in the locale's order.

```tsx
<DateField.Root aria-label="Born" name="born" onValueChange={save} />
```

Each part is a spinbutton: type digits, or use Up, Down, PageUp, PageDown, Home and End; Left and Right move between parts; Backspace empties one. The value is `null` until all parts are filled. Part names come from `Intl`; `labels` overrides them. With `name`, the form gets `YYYY-MM-DD`. `createDateField()` holds the parts and the value.
