# Presence

Keeps an element in the page until its exit animation has ended. Use it for things of your own: the parts that open and close already do this.

```tsx live
import { signal } from '@brishstack/js';
import { Presence } from '@brishstack/primitives/presence';

export default () => {
  const [open, setOpen] = signal(true);

  return (
    <>
      <button type="button" class="btn" onClick={() => setOpen(!open())}>
        {open() ? 'Hide' : 'Show'}
      </button>
      <Presence present={open()}>
        {({ ref, state }) => (
          <p
            ref={ref}
            data-state={state()}
            class="transition-opacity duration-500 data-[state=closed]:opacity-0"
          >
            Your changes are saved.
          </p>
        )}
      </Presence>
    </>
  );
};
```

The classes are only an example: `Presence` draws nothing of its own.

Animate the exit with `[data-state="closed"]`. With no CSS animation or transition the element goes at once, and an animation that repeats forever is not waited for. `createPresence()` returns `mounted()`, `state()` and `ref`.

## Keys

None: it takes no focus.

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Options

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `present` | `boolean` | needed | Whether it should be on the page. |
| `children` | `(api) => elements` | needed | Draws it. `ref` goes on the element that moves, and `state()` in its `data-state`. |
