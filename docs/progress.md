# Progress

How far a task is, such as an upload, or that it is running when nobody knows how far.

```tsx live
import { signal } from '@brishstack/js';
import { Progress } from '@brishstack/primitives/progress';

export default () => {
  const [uploaded, setUploaded] = signal(30);

  return (
    <div class="grid w-full max-w-xs gap-3">
      <Progress.Root
        value={uploaded()}
        max={100}
        aria-label="Upload"
        class="h-2 bg-soft"
      >
        <Progress.Indicator
          class="h-full bg-primary"
          style={{ width: `${uploaded()}%` }}
        />
      </Progress.Root>
      <button
        type="button"
        class="btn"
        onClick={() => setUploaded((uploaded() + 10) % 110)}
      >
        Upload more
      </button>
    </div>
  );
};
```

The classes are only an example: the parts have no styles of their own.

`value={undefined}` means unknown, and `max` is 100 when left out. Both parts carry `data-state` (`indeterminate`, `loading`, `complete`), `data-value`, `data-max`; `Root` has `role="progressbar"` and the `aria-value*` attributes. `getValueLabel(value, max)` words what is read. Give `Root` a name.

## Keys

None: it takes no focus.

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `Progress.Root` | `div` | The bar. Give it a name with `aria-label`. |
| `Progress.Indicator` | `div` | The part that is done. |

## Options

### Progress.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number` |  | How far it is. Leave it out when nobody knows. |
| `max` | `number` | `100` | What is all of it. |
| `getValueLabel` | `(value, max) => string` | the percentage | The words that are read out. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Progress.Root` | `data-state` (`complete`, `indeterminate`, `loading`), `data-value`, `data-max` | `role="progressbar"`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext` |
| `Progress.Indicator` | `data-state` (`complete`, `indeterminate`, `loading`), `data-value`, `data-max` |  |

- `data-value`: its value.
- `data-max`: the `max` that you gave.
