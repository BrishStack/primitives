# TimeField

A time typed part by part.

```tsx
<TimeField.Root aria-label="Starts at" onValueChange={save} />
```

The value is `{ hour, minute, second }` with `hour` 0 to 23. A 12-hour locale adds an AM/PM part; set `hourCycle={12}` or `{24}` to choose, and `showSeconds` for seconds. Keys are those of [DateField](date-field.md). `createTimeField()` holds the parts and the value.
