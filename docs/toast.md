# Toast

Short messages that leave on their own, such as that something was saved.

```tsx live
import { createToaster, Toast } from '@brishstack/primitives/toast';

const toaster = createToaster({ duration: 5000, max: 5 });

export default () => (
  <>
    <button
      type="button"
      class="btn"
      onClick={() => toaster.add({ title: 'Saved' })}
    >
      Save
    </button>
    <Toast.Viewport
      toaster={toaster}
      label="Notifications"
      class="fixed end-4 bottom-4 z-10"
    >
      {(toast) => (
        <Toast.Root
          toast={toast}
          class="card mt-2 flex-row items-center gap-4 p-3"
        >
          <Toast.Title>{toast.title}</Toast.Title>
          <Toast.Close aria-label="Dismiss" class="btn btn-sm">
            ×
          </Toast.Close>
        </Toast.Root>
      )}
    </Toast.Viewport>
  </>
);
```

The classes are only an example: the parts have no styles of their own.

Render the viewport early, so that screen readers hear the first toast. Toasts are announced politely; `urgent: true` makes one an alert, read out at once. `Toast.Root` is the list item; its children sit in an element inside it that takes no part in the layout. Timers wait while the pointer or focus is on the list; Escape closes the focused toast. Do not put the only route to an action in a toast.

## Keys

| Key | Does |
| --- | --- |
| Tab | reaches a toast and its buttons |
| Escape | dismisses the focused toast |

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `Toast.Viewport` | `div` | Where toasts show: a named region whose list is announced politely. Render one, early. |
| `Toast.Root` | `li` | One message. |
| `Toast.Title` | `div` | What happened. |
| `Toast.Description` | `div` | More about it. |
| `Toast.Close` | `button` | Takes the message away. Give it a name with `aria-label`. |

## Options

### Toast.Viewport

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `toaster` | `{ toasts }` | needed | What `createToaster()` gave you. |
| `label` | `string` | needed | The name of the list for screen readers. |
| `children` | `(toast) => elements` | needed | Draws one message. |

### Toast.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `toast` | `ToastData` | needed | The message that `children` got. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Toast.Viewport` |  | `role="region"`, `aria-label` |
| an `ol` in it |  | `aria-live="polite"` |
| `Toast.Root` |  | `aria-live="off"` |
| a `div` in it |  | `role="alert"` |
