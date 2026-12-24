# DateField

A date typed part by part, in the locale's order.

```tsx
<DateField.Root aria-label="Born" name="born" onValueChange={save} />
```

Each part is a spinbutton: type digits, or use Up, Down, PageUp, PageDown, Home and End; Left and Right move between parts; Backspace empties one. The value is `null` until all parts are filled. Part names come from `Intl`; `labels` overrides them. With `name`, the form gets `YYYY-MM-DD`. `createDateField()` holds the parts and the value.

## Keys

| Key | Does |
| --- | --- |
| digits | types the part and moves on when it is full |
| Up, Down | one more or less, wrapping |
| PageUp, PageDown | a bigger step |
| Home, End | smallest or largest |
| Backspace, Delete | empties the part |
| Left, Right | previous or next part |

Left and Right swap in right-to-left.

With `name` and `required`, the form is not sent while there is no whole date.
