# DatePicker

A date field with a calendar in a popover.

```tsx
<DatePicker.Root onValueChange={save}>
  <DatePicker.Field aria-label="Due" />
  <DatePicker.Trigger aria-label="Choose date">▾</DatePicker.Trigger>
  <DatePicker.Content aria-label="Due date">
    <DatePicker.Calendar>
      <Calendar.Heading />
      <Calendar.Grid />
    </DatePicker.Calendar>
  </DatePicker.Content>
</DatePicker.Root>
```

Opening focuses the chosen day; choosing closes and returns to the trigger. Set `locale`, `min`, `max` and `isDateUnavailable` on `Root`. A typed date they rule out stays in the field, marked `data-invalid` and `aria-invalid`, and is not reported or submitted. There is no date-and-time picker: put a [TimeField](time-field.md) beside it.

## Keys

| Key | Does |
| --- | --- |
| Enter, Space on the trigger | opens on the chosen day |
| Escape | closes and returns to the trigger |

The field has the keys of [DateField](date-field.md); the days have those of [Calendar](calendar.md).
