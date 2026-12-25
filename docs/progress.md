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
