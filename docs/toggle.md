# Toggle

A button that stays pressed until pressed again, such as Bold in an editor. For a setting, use a [Switch](switch.md).

```tsx live
import { signal } from '@brishstack/js';
import { Toggle } from '@brishstack/primitives/toggle';

export default () => {
  const [bold, setBold] = signal(false);

  return (
    <>
      <Toggle
        aria-label="Bold"
        pressed={bold()}
        onPressedChange={setBold}
        class="btn data-[state=on]:bg-primary data-[state=on]:text-on-primary"
      >
        B
      </Toggle>
      <p class={bold() ? 'font-bold' : undefined}>Good tea takes time.</p>
    </>
  );
};
```

The classes are only an example: the button has no styles of its own.

`aria-pressed`, `data-state` (`on`, `off`). Options: `pressed`, `defaultPressed`, `onPressedChange`, `disabled`. Keyboard: Space and Enter.

## Keys

| Key | Does |
| --- | --- |
| Enter, Space | presses or releases |

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Options

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `pressed` | `boolean` |  | Whether it is pressed, when you keep that. |
| `defaultPressed` | `boolean` | `false` | Whether it is pressed at first. |
| `onPressedChange` | `(pressed) => void` |  | Runs with the new state. |
| `disabled` | `boolean` | `false` | It cannot be used. |

It draws `button`, and takes all that this element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Toggle` | `data-state` (`on`, `off`), `data-disabled` | `aria-pressed` |
