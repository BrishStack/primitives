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
      class="input flex w-auto gap-1 [&>input]:text-center"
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
