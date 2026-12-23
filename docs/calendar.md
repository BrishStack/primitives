# Calendar

A month to pick a day from.

```tsx
<Calendar.Root onValueChange={choose} min={{ year: 2027, month: 1, day: 1 }}>
  <Calendar.Previous aria-label="Previous month">‹</Calendar.Previous>
  <Calendar.Heading />
  <Calendar.Next aria-label="Next month">›</Calendar.Next>
  <Calendar.Grid />
</Calendar.Root>
```

A date is `{ year, month, day }` on the Gregorian calendar, with no time and no time zone; `toISODate()`, `parseDate()` and `today()` help. Names, digits, the first day of the week and weekends follow `locale`. Firefox has no week data, so pass `firstDayOfWeek` (0 is Sunday) for regions where the built-in exceptions do not cover you. Other calendar systems, including the Bangla calendar, are not supported yet.

| Key | Moves |
| --- | --- |
| Left, Right | a day |
| Up, Down | a week |
| Home, End | to the start or end of the week |
| PageUp, PageDown | a month, or a year with Shift |
| Enter, Space | chooses the day |

Day buttons set `data-selected`, `data-today`, `data-outside`, `data-weekend` and `aria-disabled`.
