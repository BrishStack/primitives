# TimeField

A time of day typed part by part, such as when a shift starts.

```tsx live
import { signal } from '@brishstack/js';
import { TimeField, type TimeValue } from '@brishstack/primitives/time-field';

export default () => {
  const [start, setStart] = signal<TimeValue | null>({
    hour: 9,
    minute: 30,
    second: 0,
  });

  return (
    <div class="grid gap-3">
      <TimeField.Root
        aria-label="Starts at"
        name="start"
        value={start()}
        onValueChange={setStart}
        class="input flex gap-1 [&_input]:text-center"
      />
      <p role="status">
        {start()
          ? `${start()?.hour} h ${start()?.minute} min`
          : 'Not a whole time yet'}
      </p>
    </div>
  );
};
```

The classes are only an example: the part has no styles of its own.

The value is `{ hour, minute, second }` with `hour` 0 to 23. A 12-hour locale adds an AM/PM part; set `hourCycle={12}` or `{24}` to choose, and `showSeconds` for seconds. With `name`, the form gets `HH:MM:SS`. Keys are those of [DateField](date-field.md). `createTimeField()` holds the parts and the value.

## Keys

| Key | Does |
| --- | --- |
| digits | types the part and moves on when it is full |
| a, p | AM or PM, on that part |
| Up, Down | one more or less, wrapping |
| PageUp, PageDown | a bigger step |
| Home, End | smallest or largest |
| Backspace, Delete | empties the part |
| Left, Right | the part on that side |

In a right-to-left page the parts stand where the locale's own text has them, so 09:30 stays 09:30. Left and Right go to the part on that side.

With `name` and `required`, the form is not sent while there is no whole time.

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Options

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `TimeValue` |  | The time, or `null`, when you keep it. |
| `defaultValue` | `TimeValue` | nothing | The time at first. |
| `onValueChange` | `(value) => void` |  | Runs with the time, or with `null` once a part is emptied. |
| `locale` | `string` | that of a `DirectionProvider`, or the browser’s | The language of names and digits, such as `bn-BD`. |
| `hourCycle` | `12`, `24` | as the locale has it | A clock of 12 or of 24 hours. |
| `showSeconds` | `boolean` | `false` | Seconds too. |
| `disabled` | `boolean` | `false` | It cannot be used. |
| `labels` | `{ dayPeriod, hour, minute, second }` |  | Names for the parts, in place of those of the locale. |
| `name` | `string` |  | Its name in a form. Without one, a form does not get it. |
| `required` | `boolean` | `false` | A form is not sent while it is empty. |

It draws `div`, and takes all that this element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `TimeField.Root` | `data-disabled` | `role="group"` |
| an `input` in it | `data-segment`, `data-placeholder` | `role="spinbutton"`, `aria-label`, `aria-invalid`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext` |
| a `span` in it |  | `aria-hidden` |
| an `input` in it | `data-segment`, `data-placeholder` | `role="spinbutton"`, `aria-label`, `aria-invalid`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext` |
| a `span` in it |  | `aria-hidden` |

- `data-placeholder`: nothing is chosen or typed yet.
- `data-segment`: which part it is, such as `month`.
