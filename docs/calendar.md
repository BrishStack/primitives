# Calendar

A month to pick a day from, always in view. To type the date too, use a [DatePicker](date-picker.md).

```tsx live height=420
import { signal } from '@brishstack/js';
import {
  Calendar,
  type CalendarDate,
  toISODate,
  today,
} from '@brishstack/primitives/calendar';

const grid =
  '[&_button]:size-9 [&_button]:rounded-control [&_[data-outside]]:text-quiet [&_[data-selected]]:bg-primary [&_[data-selected]]:text-on-primary';

export default () => {
  const [day, setDay] = signal<CalendarDate>(today());

  return (
    <div class="grid justify-items-center gap-3">
      <Calendar.Root value={day()} onValueChange={setDay} class="card p-3">
        <div class="flex items-center justify-between">
          <Calendar.Previous aria-label="Previous month" class="btn">
            ‹
          </Calendar.Previous>
          <Calendar.Heading class="font-semibold" />
          <Calendar.Next aria-label="Next month" class="btn">
            ›
          </Calendar.Next>
        </div>
        <Calendar.Grid class={grid} />
      </Calendar.Root>
      <p role="status">Delivery on {toISODate(day())}</p>
    </div>
  );
};
```

The classes are only an example: the parts have no styles of their own.

A date is `{ year, month, day }` on the Gregorian calendar, with no time and no time zone; `toISODate()`, `parseDate()` and `today()` help. Names, digits, the first day of the week and weekends follow `locale`. Firefox has no week data, so pass `firstDayOfWeek` (0 is Sunday) for regions where the built-in exceptions do not cover you.

## A range of days

```tsx
import { signal } from '@brishstack/js';
import { Calendar, type DateRange } from '@brishstack/primitives/calendar';

export const Stay = () => {
  const [days, setDays] = signal<DateRange | null>(null);

  return (
    <Calendar.Range value={days()} onValueChange={setDays}>
      <Calendar.Previous aria-label="Previous month">‹</Calendar.Previous>
      <Calendar.Heading />
      <Calendar.Next aria-label="Next month">›</Calendar.Next>
      <Calendar.Grid />
    </Calendar.Range>
  );
};
```

`Range` takes the place of `Root`. The first day chosen waits for the second, in either order, and `onValueChange` runs when there are both; the same day twice is a range of one day. Meanwhile the days up to the pointer or the focus are shown as chosen. A range cannot run over a day that `isDateUnavailable` rules out: it starts again from the day pressed.

Days in the range set `data-range` to `start`, `middle`, `end` or `only`, besides `data-selected`.

## Other calendars

```tsx
import { Calendar } from '@brishstack/primitives/calendar';

export const Bangla = () => (
  <Calendar.Root calendar="bangla-bd" locale="bn-BD-u-nu-beng">
    <Calendar.Heading />
    <Calendar.Grid />
  </Calendar.Root>
);

export const Persian = () => (
  <Calendar.Root calendar="persian" locale="fa-IR">
    <Calendar.Heading />
    <Calendar.Grid />
  </Calendar.Root>
);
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

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `Calendar.Root` | `div` | Holds the chosen day and the month that shows. |
| `Calendar.Range` | `div` | In place of `Root`, to choose the first and the last day of a range. |
| `Calendar.Heading` | `div` | The month and year shown; read out when they change. |
| `Calendar.Previous` | `button` | To the month before. Give it a name with `aria-label`. |
| `Calendar.Next` | `button` | To the month after. Give it a name with `aria-label`. |
| `Calendar.Grid` | `table` | The table of days. Tab stops at it once, and the arrow keys move inside. |

## Options

### Calendar.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `CalendarDate` |  | The chosen day, when you keep it. |
| `defaultValue` | `CalendarDate` | nothing | What is chosen at first, when the component keeps it. |
| `onValueChange` | `(value) => void` |  | Runs with the chosen day. |
| `autoFocus` | `boolean` | `false` | Puts the focus on the chosen day when the calendar appears. |
| `locale` | `string` | that of a `DirectionProvider`, or the browser’s | The language of names and digits, such as `bn-BD`. |
| `calendar` | `string` | `'gregory'` | `gregory`, one that `Intl` knows, such as `persian`, or `bangla-bd`. What you get stays Gregorian. |
| `firstDayOfWeek` | `number` | as the locale has it | `0` is Sunday, `1` is Monday. |
| `min` | `CalendarDate` | no limit | The smallest one that can be chosen. |
| `max` | `CalendarDate` | no limit | The largest one that can be chosen. |
| `isDateUnavailable` | `(date) => boolean` |  | Return `true` for a day that nobody can choose. |

### Calendar.Range

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `DateRange` |  | The first and the last day, when you keep them. |
| `defaultValue` | `DateRange` | nothing | The days that are chosen at first. |
| `onValueChange` | `(value) => void` |  | Runs with the new value, each time it should change. |
| `autoFocus` | `boolean` | `false` | Puts the focus on the chosen day when the calendar appears. |
| `locale` | `string` | that of a `DirectionProvider`, or the browser’s | The language of names and digits, such as `bn-BD`. |
| `calendar` | `string` | `'gregory'` | `gregory`, one that `Intl` knows, such as `persian`, or `bangla-bd`. What you get stays Gregorian. |
| `firstDayOfWeek` | `number` | as the locale has it | `0` is Sunday, `1` is Monday. |
| `min` | `CalendarDate` | no limit | The smallest one that can be chosen. |
| `max` | `CalendarDate` | no limit | The largest one that can be chosen. |
| `isDateUnavailable` | `(date) => boolean` |  | Return `true` for a day that nobody can choose. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Calendar.Heading` |  | `aria-live="polite"` |
| `Calendar.Previous` | `data-disabled` | `aria-disabled` |
| `Calendar.Next` | `data-disabled` | `aria-disabled` |
| `Calendar.Grid` |  | `role="grid"`, `aria-labelledby`, `aria-multiselectable` |
| a `td` in it |  | `role="gridcell"`, `aria-selected` |
| a `button` in it | `data-date`, `data-outside`, `data-today`, `data-weekend`, `data-selected`, `data-range` (`start`, `middle`, `end`, `only`) | `aria-label`, `aria-disabled` |

- `data-outside`: a day of the month before or after.
- `data-today`: today.
- `data-weekend`: a day of the weekend.
- `data-selected`: the chosen day, or one in the range.
- `data-range`: the place of a day in the range.
- `data-date`: the day, such as `2026-12-31`.
