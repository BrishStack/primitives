# AlertDialog

A dialog that must be answered before the user can go on: confirming a delete, or leaving with unsaved changes. For a task the user chose to do, use [Dialog](dialog.md).

```tsx live
import { signal } from '@brishstack/js';
import { AlertDialog } from '@brishstack/primitives/alert-dialog';

export default () => {
  const [files, setFiles] = signal(14);

  return (
    <AlertDialog.Root>
      <p role="status">{files()} files</p>
      <AlertDialog.Trigger class="btn">Delete project</AlertDialog.Trigger>
      <AlertDialog.Overlay class="fixed inset-0 z-10 bg-black/50" />
      <AlertDialog.Content class="card card-body fixed inset-0 z-10 m-auto h-fit w-80">
        <AlertDialog.Title class="card-title">
          Delete this project?
        </AlertDialog.Title>
        <AlertDialog.Description>
          All its files are removed. This cannot be undone.
        </AlertDialog.Description>
        <AlertDialog.Cancel class="btn">Keep project</AlertDialog.Cancel>
        <AlertDialog.Action class="btn btn-danger" onClick={() => setFiles(0)}>
          Delete project
        </AlertDialog.Action>
      </AlertDialog.Content>
    </AlertDialog.Root>
  );
};
```

The classes are only an example: the parts have no styles of their own.

## How it differs from Dialog

| What | Dialog | AlertDialog |
| --- | --- | --- |
| Role | `dialog` | `alertdialog` |
| Press outside | closes it | does nothing |
| Escape | closes it | closes it, as Cancel does |
| First focus | first focusable element | **Cancel**, so Enter does not run the destructive action |
| Description | optional | required |
| Closing | `Close` | `Cancel` or `Action` (there is no `Close`) |

It is always modal. A missing Title, Description or Cancel warns in development.

## Without the components

`createAlertDialog()` returns what `createDialog()` does, plus `getCancelProps()`, `getActionProps()` and `registerCancel()` for your Cancel button.

## Keyboard

| Key | What it does |
| --- | --- |
| Enter, Space | On the focused button: Cancel closes, Action runs and closes. |
| Tab, Shift+Tab | Moves focus inside the dialog, wrapping around. |
| Escape | Closes it, as Cancel does. |

Follows the [WAI-ARIA alert dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/).

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `AlertDialog.Root` | nothing | Holds the state. |
| `AlertDialog.Trigger` | `button` | Opens and closes it. |
| `AlertDialog.Overlay` | `div` | What lies between the page and the window. It is there only while the page behind cannot be used. |
| `AlertDialog.Content` | `div` | The window, at the end of the page. |
| `AlertDialog.Title` | `h2` | The name of the window. It needs one. |
| `AlertDialog.Description` | `p` | What is decided. It needs one. |
| `AlertDialog.Cancel` | `button` | The safe way out. Focus starts here. |
| `AlertDialog.Action` | `button` | Does the thing, then closes. Call `preventDefault()` in `onClick` to keep the dialog open. |

## Options

### AlertDialog.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `open` | `boolean` |  | Whether it is open, when you keep that. |
| `defaultOpen` | `boolean` | `false` | Whether it is open at first. |
| `onOpenChange` | `(open) => void` |  | Runs each time it should open or close. |
| `closeOnEscape` | `boolean` | `true` | Escape does what `Cancel` does. |
| `onOpenAutoFocus` | `(event) => void` |  | Runs before the focus moves in. `event.preventDefault()` leaves it where it is. |
| `onCloseAutoFocus` | `(event) => void` |  | Runs before the focus goes back. `event.preventDefault()` leaves it where it is. |
| `onEscapeKeyDown` | `(event) => void` |  | Runs when Escape is pressed. `event.preventDefault()` keeps it open. |
| `onPointerDownOutside` | `(event) => void` |  | Runs on a press outside. It stays open. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `AlertDialog.Trigger` | `data-state` (`open`, `closed`) | `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls` |
| `AlertDialog.Overlay` | `data-state` (`open`, `closed`) |  |
| `AlertDialog.Content` | `data-state` (`open`, `closed`) | `role="alertdialog"`, `aria-modal`, `aria-labelledby`, `aria-describedby` |
