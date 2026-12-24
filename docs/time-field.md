# TimeField

A time typed part by part.

```tsx
<TimeField.Root aria-label="Starts at" onValueChange={save} />
```

The value is `{ hour, minute, second }` with `hour` 0 to 23. A 12-hour locale adds an AM/PM part; set `hourCycle={12}` or `{24}` to choose, and `showSeconds` for seconds. Keys are those of [DateField](date-field.md). `createTimeField()` holds the parts and the value.

## Keys

| Key | Does |
| --- | --- |
| digits | types the part and moves on when it is full |
| a, p | AM or PM, on that part |
| Up, Down | one more or less, wrapping |
| PageUp, PageDown | a bigger step |
| Home, End | smallest or largest |
| Backspace, Delete | empties the part |
| Left, Right | previous or next part |

Left and Right swap in right-to-left.

With `name` and `required`, the form is not sent while there is no whole time.
