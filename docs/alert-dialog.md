# AlertDialog

A dialog that must be answered before the user can go on: confirming a delete, or leaving with unsaved changes. For a task the user chose to do, use [Dialog](dialog.md).

```tsx
import { AlertDialog } from '@brishstack/primitives/alert-dialog';

<AlertDialog.Root>
  <AlertDialog.Trigger>Delete project</AlertDialog.Trigger>
  <AlertDialog.Overlay class="overlay" />
  <AlertDialog.Content class="panel">
    <AlertDialog.Title>Delete this project?</AlertDialog.Title>
    <AlertDialog.Description>All 14 files are removed. This cannot be undone.</AlertDialog.Description>
    <AlertDialog.Cancel>Keep project</AlertDialog.Cancel>
    <AlertDialog.Action onClick={remove}>Delete project</AlertDialog.Action>
  </AlertDialog.Content>
</AlertDialog.Root>
```

## How it differs from Dialog

| | Dialog | AlertDialog |
| --- | --- | --- |
| Role | `dialog` | `alertdialog` |
| Press outside | closes it | does nothing |
| Escape | closes it | closes it, as Cancel does |
| First focus | first focusable element | **Cancel**, so Enter does not run the destructive action |
| Description | optional | required |
| Closing | `Close` | `Cancel` or `Action` (there is no `Close`) |

It is always modal. A missing Title, Description or Cancel warns in development.

## Parts

`Root`, `Trigger`, `Overlay`, `Content`, `Title`, `Description` are those of [Dialog](dialog.md), with the same options, except `modal` and `closeOnOutsidePress`, which are fixed.

| Part | Renders | What it does |
| --- | --- | --- |
| `AlertDialog.Cancel` | `button` | Closes without doing anything. Focus starts here. |
| `AlertDialog.Action` | `button` | Runs your `onClick`, then closes. Call `event.preventDefault()` to keep it open, for example while a request is running. |

## Without the components

`createAlertDialog()` returns what `createDialog()` does, plus `getCancelProps()`, `getActionProps()` and `registerCancel()` for your Cancel button.

## Keyboard

| Key | What it does |
| --- | --- |
| Enter, Space | On the focused button: Cancel closes, Action runs and closes. |
| Tab, Shift+Tab | Moves focus inside the dialog, wrapping around. |
| Escape | Closes it, as Cancel does. |

Follows the [WAI-ARIA alert dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/).
