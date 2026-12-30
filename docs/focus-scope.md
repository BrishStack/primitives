# FocusScope

Moves focus into its element when it appears, and gives it back when it goes. Use it for a panel of your own that takes over for a moment: [Dialog](dialog.md) and [Popover](popover.md) already do this.

```tsx live
import { Show, signal } from '@brishstack/js';
import { FocusScope } from '@brishstack/primitives/focus-scope';

export default () => {
  const [open, setOpen] = signal(false);

  return (
    <>
      <button type="button" class="btn" onClick={() => setOpen(true)}>
        Rename
      </button>
      <Show when={open()}>
        <FocusScope
          trapped
          role="group"
          aria-label="Rename"
          class="card flex-row gap-2 p-3"
        >
          <input aria-label="Name" class="input" />
          <button type="button" class="btn" onClick={() => setOpen(false)}>
            Save
          </button>
        </FocusScope>
      </Show>
    </>
  );
};
```

The classes are only an example: the element has no styles of its own.

While it is trapped, what is outside is not in use: a press there keeps the focus inside, so text outside cannot be selected and native controls such as a slider do not react.

`createFocusScope()` and `tabbables()` are the behaviour without the element.

## Keys

| Key | Does |
| --- | --- |
| Tab, Shift+Tab | cycles inside, when `trapped` |

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Options

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `initialFocus` | `() => HTMLElement` | the first that Tab reaches | Returns the element that gets the focus. |
| `onOpenAutoFocus` | `(event) => void` |  | Runs before the focus moves in. `event.preventDefault()` leaves it where it is. |
| `onCloseAutoFocus` | `(event) => void` |  | Runs before the focus goes back. `event.preventDefault()` leaves it where it is. |
| `trapped` | `boolean` | `false` | Tab and the focus stay inside. Only the newest one that traps does so. |
| `restoreFocus` | `boolean` | `true` | Gives the focus back to where it was. |

It draws `div`, and takes all that this element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).
