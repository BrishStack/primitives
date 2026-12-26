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

| Prop | Default | Meaning |
| --- | --- | --- |
| `trapped` | `false` | Keeps Tab and focus inside. Only the newest trapping scope traps. |
| `restoreFocus` | `true` | Returns focus to where it was. |
| `initialFocus` | first tabbable | A function returning the element to focus. |
| `onOpenAutoFocus`, `onCloseAutoFocus` | | `event.preventDefault()` leaves focus where it is. |

While it is trapped, what is outside is not in use: a press there keeps the focus inside, so text outside cannot be selected and native controls such as a slider do not react.

`createFocusScope()` and `tabbables()` are the behaviour without the element.

## Keys

| Key | Does |
| --- | --- |
| Tab, Shift+Tab | cycles inside, when `trapped` |
