# DatePicker

A date field with a calendar in a popover, for a date people may type or look up, such as a deadline.

```tsx live
import { Calendar, today } from '@brishstack/primitives/calendar';
import { DatePicker } from '@brishstack/primitives/date-picker';

const grid =
  '[&_button]:size-9 [&_button]:rounded-control [&_[data-outside]]:text-quiet [&_[aria-disabled]]:opacity-50 [&_[data-selected]]:bg-primary [&_[data-selected]]:text-on-primary';

export default () => (
  <DatePicker.Root defaultValue={today()} min={today()} offset={6}>
    <DatePicker.Field
      aria-label="Due"
      name="due"
      class="input flex w-auto gap-1 [&_input]:text-center"
    />
    <DatePicker.Trigger aria-label="Choose date" class="btn">
      ▾
    </DatePicker.Trigger>
    <DatePicker.Content aria-label="Due date" class="card z-10 p-3">
      <DatePicker.Calendar>
        <div class="flex items-center justify-between">
          <Calendar.Previous
            aria-label="Previous month"
            class="btn data-disabled:opacity-50"
          >
            ‹
          </Calendar.Previous>
          <Calendar.Heading class="font-semibold" />
          <Calendar.Next aria-label="Next month" class="btn">
            ›
          </Calendar.Next>
        </div>
        <Calendar.Grid class={grid} />
      </DatePicker.Calendar>
    </DatePicker.Content>
  </DatePicker.Root>
);
```

The classes are only an example: the parts have no styles of their own.

Opening focuses the chosen day; choosing closes and returns to the trigger. Set `locale`, `min`, `max` and `isDateUnavailable` on `Root`. A typed date they rule out stays in the field, marked `data-invalid` and `aria-invalid`, and is not reported or submitted. There is no date-and-time picker: put a [TimeField](time-field.md) beside it.

## Keys

| Key | Does |
| --- | --- |
| Enter, Space on the trigger | opens on the chosen day |
| Escape | closes and returns to the trigger |

The field has the keys of [DateField](date-field.md); the days have those of [Calendar](calendar.md).

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `DatePicker.Root` | nothing | Holds the date, and whether the calendar is open. |
| `DatePicker.Field` | `div` | The typed field, kept in step with the calendar. |
| `DatePicker.Trigger` | `button` | Opens the calendar. |
| `DatePicker.Content` | `div` | The panel that holds the calendar, at the end of the page. |
| `DatePicker.Calendar` | `div` | A calendar inside `Content`. Choosing a day closes the picker. |

## Options

### DatePicker.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `CalendarDate` |  | The date, or `null`, when you keep it. |
| `defaultValue` | `CalendarDate` | nothing | The date at first. |
| `onValueChange` | `(value) => void` |  | Runs with the date, or with `null` once a part is emptied. |
| `open` | `boolean` |  | Whether it is open, when you keep that. |
| `defaultOpen` | `boolean` | `false` | Whether it is open at first. |
| `onOpenChange` | `(open) => void` |  | Runs each time it should open or close. |
| `modal` | `boolean` | `false` | The page behind cannot be used while the calendar is open. |
| `closeOnEscape` | `boolean` | `true` | As with a Dialog. |
| `closeOnOutsidePress` | `boolean` | `true` | As with a Dialog. |
| `onOpenAutoFocus` | `(event) => void` |  | Runs before the focus moves in. `event.preventDefault()` leaves it where it is. |
| `onCloseAutoFocus` | `(event) => void` |  | Runs before the focus goes back. `event.preventDefault()` leaves it where it is. |
| `onEscapeKeyDown` | `(event) => void` |  | Runs when Escape is pressed. `event.preventDefault()` keeps it open. |
| `onPointerDownOutside` | `(event) => void` |  | Runs on a press outside. `event.preventDefault()` keeps it open. |
| `placement` | `top`, `right`, `bottom`, `left`, each also with `-start` or `-end` | `'bottom'` | Where the calendar stands, seen from the button. |
| `offset` | `number` | `0` | The gap to the button, in pixels. |
| `flip` | `boolean` | `true` | Goes to the other side when there is no room. |
| `shift` | `number` or `false` | `0` | Stays this far from the edge of the window. `false` turns it off. |
| `dir` | `'ltr'`, `'rtl'` | that of the page around it | The direction of the text: `start` and `end` follow it. |
| `arrowSize` | `number` | `10` | The size of the arrow, to place it well. |
| `locale` | `string` | that of a `DirectionProvider`, or the browser’s | The language of names and digits, such as `bn-BD`. |
| `calendar` | `string` | `'gregory'` | `gregory`, one that `Intl` knows, such as `persian`, or `bangla-bd`. What you get stays Gregorian. |
| `min` | `CalendarDate` | no limit | The smallest one that can be chosen. |
| `max` | `CalendarDate` | no limit | The largest one that can be chosen. |
| `isDateUnavailable` | `(date) => boolean` |  | Return `true` for a day that nobody can choose. |

### DatePicker.Field

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `locale` | `string` | that of a `DirectionProvider`, or the browser’s | The language of names and digits, such as `bn-BD`. |
| `calendar` | `string` | `'gregory'` | `gregory`, one that `Intl` knows, such as `persian`, or `bangla-bd`. What you get stays Gregorian. |
| `isInvalid` | `(date) => boolean` |  | Return `true` for a date that may not be typed. |
| `disabled` | `boolean` | `false` | It cannot be used. |
| `labels` | `{ day, month, year }` |  | Names for the parts, in place of the locale's. |
| `name` | `string` |  | Its name in a form. Without one, a form does not get it. |
| `required` | `boolean` | `false` | A form is not sent while it is empty. |

### DatePicker.Calendar

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `locale` | `string` | that of a `DirectionProvider`, or the browser’s | The language of names and digits, such as `bn-BD`. |
| `calendar` | `string` | `'gregory'` | `gregory`, one that `Intl` knows, such as `persian`, or `bangla-bd`. What you get stays Gregorian. |
| `firstDayOfWeek` | `number` | as the locale has it | `0` is Sunday, `1` is Monday. |
| `min` | `CalendarDate` | no limit | The smallest one that can be chosen. |
| `max` | `CalendarDate` | no limit | The largest one that can be chosen. |
| `isDateUnavailable` | `(date) => boolean` |  | Return `true` for a day that nobody can choose. |
| `autoFocus` | `boolean` | `false` | Puts the focus on the chosen day when the calendar appears. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `DatePicker.Field` | `data-disabled`, `data-invalid` | `role="group"` |
| an `input` in it | `data-segment`, `data-placeholder` | `role="spinbutton"`, `aria-label`, `aria-invalid`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext` |
| a `span` in it |  | `aria-hidden` |
| an `input` in it | `data-segment`, `data-placeholder` | `role="spinbutton"`, `aria-label`, `aria-invalid`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext` |
| a `span` in it |  | `aria-hidden` |
| `DatePicker.Trigger` | `data-state` (`open`, `closed`) | `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls` |
| `DatePicker.Content` | `data-state` (`open`, `closed`), `data-placement`, `--anchor-width` | `role="dialog"`, `aria-modal`, `aria-labelledby`, `aria-describedby` |

- `data-placement`: where it really stands, also when it had to go to the other side.
- `data-placeholder`: nothing is chosen or typed yet.
- `data-segment`: which part it is, such as `month`.
- `data-invalid`: something is wrong with the value.
- `--anchor-width`: the width of what it stands next to.
