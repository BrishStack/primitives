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

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Options

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `CalendarDate` |  | The date, or `null`, when you keep it. |
| `defaultValue` | `CalendarDate` | nothing | The date at first. |
| `onValueChange` | `(value) => void` |  | Runs with the date, or with `null` once a part is emptied. |
| `locale` | `string` | that of a `DirectionProvider`, or the browser’s | The language of names and digits, such as `bn-BD`. |
| `calendar` | `string` | `'gregory'` | `gregory`, one that `Intl` knows, such as `persian`, or `bangla-bd`. What you get stays Gregorian. |
| `isInvalid` | `(date) => boolean` |  | Return `true` for a date that may not be typed. |
| `disabled` | `boolean` | `false` | It cannot be used. |
| `labels` | `{ day, month, year }` |  | Names for the parts, in place of the locale's. |
| `name` | `string` |  | Its name in a form. Without one, a form does not get it. |
| `required` | `boolean` | `false` | A form is not sent while it is empty. |

It draws `div`, and takes all that this element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `DateField.Root` | `data-disabled`, `data-invalid` | `role="group"` |
| an `input` in it | `data-segment`, `data-placeholder` | `role="spinbutton"`, `aria-label`, `aria-invalid`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext` |
| a `span` in it |  | `aria-hidden` |
| an `input` in it | `data-segment`, `data-placeholder` | `role="spinbutton"`, `aria-label`, `aria-invalid`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext` |
| a `span` in it |  | `aria-hidden` |

- `data-placeholder`: nothing is chosen or typed yet.
- `data-segment`: which part it is, such as `month`.
- `data-invalid`: something is wrong with the value.
