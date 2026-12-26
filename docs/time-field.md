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
