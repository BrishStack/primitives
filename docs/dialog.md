# Dialog

A window over the page, for a short task that the rest of the page waits for.

While it is open, focus stays inside it, the page behind cannot be scrolled or reached, Escape and a press outside close it, and closing puts focus back on what opened it. For a dialog that must get an answer before the user can go on (confirm a delete), use [AlertDialog](alert-dialog.md).

```tsx live
import { signal } from '@brishstack/js';
import { Dialog } from '@brishstack/primitives/dialog';

export default () => {
  const [name, setName] = signal('Nadia Rahman');

  return (
    <Dialog.Root>
      <p>{name()}</p>
      <Dialog.Trigger class="btn">Edit profile</Dialog.Trigger>
      <Dialog.Overlay class="fixed inset-0 z-10 bg-black/50" />
      <Dialog.Content class="card card-body fixed inset-0 z-10 m-auto h-fit w-80">
        <Dialog.Title class="card-title">Edit profile</Dialog.Title>
        <Dialog.Description>
          Changes show on your public page.
        </Dialog.Description>
        <input
          aria-label="Name"
          class="input"
          value={name()}
          onInput={(event) => setName(event.currentTarget.value)}
        />
        <Dialog.Close class="btn btn-primary">Done</Dialog.Close>
      </Dialog.Content>
    </Dialog.Root>
  );
};
```

The classes are only an example: the parts have no styles of their own. Style them with the attributes they set (below).

## Parts

| Part | Renders | What it does |
| --- | --- | --- |
| `Dialog.Root` | nothing | Owns the open state and the options. |
| `Dialog.Trigger` | `button` | Opens the dialog. |
| `Dialog.Overlay` | `div` | The backdrop, in the page body. Only rendered when the dialog is modal. |
| `Dialog.Content` | `div` | The dialog itself, in the page body, with `role="dialog"`. |
| `Dialog.Title` | `h2` | Names the dialog. Required: a dialog without one warns in development. |
| `Dialog.Description` | `p` | Describes it. Optional. |
| `Dialog.Close` | `button` | Closes the dialog. |

Every part accepts `as` (a tag name or a component) and `render` (a function that receives the part's props), and passes every other prop to its element.

```tsx
import { Dialog } from '@brishstack/primitives/dialog';

export const AsLink = () => (
  <Dialog.Trigger as="a" {...{ href: '#edit' }}>
    Edit
  </Dialog.Trigger>
);

export const AsButton = () => (
  <Dialog.Trigger render={(props) => <button {...props} class="btn btn-primary" />}>
    Edit
  </Dialog.Trigger>
);
```

## Options (on `Dialog.Root`)

| Option | Default | Meaning |
| --- | --- | --- |
| `open` | | The open state, when you own it (controlled). |
| `defaultOpen` | `false` | The starting state, when the dialog owns it. |
| `onOpenChange` | | Called with each requested change. When you own `open`, the dialog changes only when you change it. |
| `modal` | `true` | Trap focus, lock scroll and hide the page behind. `false` makes it a non-modal dialog: focus can leave, and moving focus outside closes it. |
| `closeOnEscape` | `true` | |
| `closeOnOutsidePress` | `true` | |
| `labels` | | `{ close }`: the accessible name of a `Dialog.Close` that has no text. |
| `onOpenAutoFocus` | | Called before focus moves in. `event.preventDefault()` leaves focus where it is. |
| `onCloseAutoFocus` | | Called before focus returns to the trigger. `event.preventDefault()` leaves focus where it is. |
| `onEscapeKeyDown` | | `event.preventDefault()` keeps the dialog open. |
| `onPointerDownOutside` | | `event.preventDefault()` keeps the dialog open. |

## Controlled and uncontrolled

Without `open` the dialog keeps its own state, and `defaultOpen` says how it starts. With `open` you keep it:

```tsx
import { signal } from '@brishstack/js';
import { Dialog } from '@brishstack/primitives/dialog';

export const Saved = () => {
  const [open, setOpen] = signal(false);

  return (
    <Dialog.Root open={open()} onOpenChange={setOpen}>
      <Dialog.Trigger>Save</Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>Saved</Dialog.Title>
        <Dialog.Close>Close</Dialog.Close>
      </Dialog.Content>
    </Dialog.Root>
  );
};
```

If you own the state and your handler refuses a change, the dialog stays as it is.

## Animating

`Content` and `Overlay` carry `data-state="open"` or `"closed"`. After `data-state` becomes `closed`, the element stays in the page until its CSS animation or transition has ended, so an exit can be animated:

```css
[role="dialog"][data-state="open"]   { animation: in 150ms ease-out; }
[role="dialog"][data-state="closed"] { animation: out 100ms ease-in; }
```

## Without the components

`createDialog()` returns the state and the props for each part. You render the elements and mount the content yourself.

```tsx
import { onMount, Show } from '@brishstack/js';
import { createDialog } from '@brishstack/primitives/dialog';
import { Portal } from '@brishstack/primitives/portal';

export const EditProfile = () => {
  const dialog = createDialog();
  const Title = () => {
    onMount(dialog.registerTitle);
    return <h2 {...dialog.getTitleProps()}>Edit profile</h2>;
  };

  return (
    <>
      <button type="button" {...dialog.getTriggerProps()}>
        Edit
      </button>
      <Show when={dialog.open()}>
        <Portal>
          <div {...dialog.getContentProps()}>
            <Title />
            <button type="button" {...dialog.getCloseProps()}>
              Done
            </button>
          </div>
        </Portal>
      </Show>
    </>
  );
};
```

Focus, the layer, scroll locking and hiding the page work as soon as the element with `getContentProps()` is on the page. Call `dialog.registerTitle()` and `dialog.registerDescription()` from your title and description (they return the function that undoes them) so that `aria-labelledby` and `aria-describedby` are only set when those elements exist.

## Keyboard

| Key | When | What it does |
| --- | --- | --- |
| Enter, Space | on the trigger | Opens the dialog. |
| Tab, Shift+Tab | inside a modal dialog | Moves focus, wrapping from the last element to the first and back. |
| Escape | dialog open | Closes it, unless `closeOnEscape` is off or the handler prevents it. |
| Enter, Space | on `Dialog.Close` | Closes it. |

## Attributes it sets

| Part | Attributes |
| --- | --- |
| Trigger | `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`, `data-state` |
| Content | `role="dialog"`, `aria-modal="true"` (modal only), `aria-labelledby` (when a `Title` is mounted), `aria-describedby` (when a `Description` is mounted), `tabindex="-1"`, `data-state` |
| Overlay | `data-state` |
| Close | `aria-label` from `labels.close`, only when it has no text |
| the page | While a modal dialog is open, the page's other top-level elements get `aria-hidden="true"` and `inert`, and the page's `overflow` is `hidden`. All of it is undone on close. Live regions (`aria-live`) are left alone. |

The ids of the content, title and description are generated; an id you set on those parts is replaced, because ARIA attributes point to them. An id on the trigger, overlay or close button is kept.

## Accessibility notes

- Follows the [WAI-ARIA Authoring Practices dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).
- Give every dialog a `Dialog.Title`. In development a missing one warns.
- A `Dialog.Close` with only an icon needs `labels.close`.
- In Safari on macOS, Tab skips buttons unless the user holds Option, as for the rest of the page. The focus trap still keeps focus inside.
