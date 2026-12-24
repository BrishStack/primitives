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

A date is `{ year, month, day }` on the Gregorian calendar, with no time and no time zone; `toISODate()`, `parseDate()` and `today()` help. Names, digits, the first day of the week and weekends follow `locale`. Firefox has no week data, so pass `firstDayOfWeek` (0 is Sunday) for regions where the built-in exceptions do not cover you.

## A range of days

```tsx
<Calendar.Range onValueChange={({ start, end }) => book(start, end)}>
  <Calendar.Heading />
  <Calendar.Grid />
</Calendar.Range>
```

`Range` takes the place of `Root`. The first day chosen waits for the second, in either order, and `onValueChange` runs when there are both; the same day twice is a range of one day. Meanwhile the days up to the pointer or the focus are shown as chosen. A range cannot run over a day that `isDateUnavailable` rules out: it starts again from the day pressed.

Days in the range set `data-range` to `start`, `middle`, `end` or `only`, besides `data-selected`.

## Other calendars

```tsx
<Calendar.Root calendar="bangla-bd" locale="bn-BD-u-nu-beng">
<Calendar.Root calendar="persian" locale="fa-IR">
```

`calendar` is `'gregory'` (default), a calendar `Intl` knows (`'persian'`, `'islamic-umalqura'`, `'hebrew'`, `'buddhist'`, …) or `'bangla-bd'`, Bangladesh's calendar as revised in 2019. It is separate from `locale`, which sets the language: `th-TH` shows Gregorian years until you also pass `calendar="buddhist"`. Only what is shown changes. `value`, `min`, `max` and `isDateUnavailable` stay Gregorian. A calendar the browser does not have falls back to Gregorian, with a warning in development.

Bangla month names are in Bangla in every locale. Digits are the locale's, and Safari writes `bn-BD` numbers in Latin digits, so add `-u-nu-beng` to the locale for Bangla ones. The West Bengal calendar, which differs, is not included.

`DatePicker.Root` takes `calendar` too, for its popup and its typed field. `DateField.Root` takes it as well: its year, month and day are that calendar's numbers. Japanese years need an era, so a Japanese field is typed in Gregorian years.

## Keys

| Key | Moves |
| --- | --- |
| Left, Right | a day |
| Up, Down | a week |
| Home, End | to the start or end of the week |
| PageUp, PageDown | a month, or a year with Shift |
| Enter, Space | chooses the day |

Day buttons set `data-selected`, `data-today`, `data-outside`, `data-weekend` and `aria-disabled`.

A previous or next button with nowhere to go is marked `aria-disabled` and `data-disabled` rather than `disabled`, so it keeps the focus. Style it with `[data-disabled]`.
