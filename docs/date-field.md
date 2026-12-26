# DateField

A date typed part by part, in the locale's order: the quickest way to give a date people know, such as a birthday.

```tsx live
import { signal } from '@brishstack/js';
import { type CalendarDate, toISODate } from '@brishstack/primitives/calendar';
import { DateField } from '@brishstack/primitives/date-field';

export default () => {
  const [born, setBorn] = signal<CalendarDate | null>({
    year: 1994,
    month: 6,
    day: 12,
  });
  const text = () => {
    const date = born();
    return date ? toISODate(date) : 'Not a whole date yet';
  };

  return (
    <div class="grid gap-3">
      <DateField.Root
        aria-label="Born"
        name="born"
        value={born()}
        onValueChange={setBorn}
        class="input flex gap-1 [&_input]:text-center"
      />
      <p role="status">{text()}</p>
    </div>
  );
};
```

The classes are only an example: the part has no styles of its own.

Each part is a spinbutton: type digits, or use Up, Down, PageUp, PageDown, Home and End; Left and Right move between parts; Backspace empties one. The value is `null` until all parts are filled. Part names come from `Intl`; `labels` overrides them. With `name`, the form gets `YYYY-MM-DD`. A whole date for which `isInvalid` returns `true` is marked `data-invalid` and `aria-invalid`, and the value stays `null`. `createDateField()` holds the parts and the value.

## Keys

| Key | Does |
| --- | --- |
| digits | types the part and moves on when it is full |
| Up, Down | one more or less, wrapping |
| PageUp, PageDown | a bigger step |
| Home, End | smallest or largest |
| Backspace, Delete | empties the part |
| Left, Right | the part on that side |

In a right-to-left page the parts stand where the locale's own text has them. Left and Right go to the part on that side.

With `name` and `required`, the form is not sent while there is no whole date.
