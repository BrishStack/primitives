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

The classes are only an example: the parts have no styles of their own. Style them with [the attributes they set](#attributes).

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

## Close on Escape, or ask first

Escape and a press outside close a dialog. `closeOnEscape={false}` and `closeOnOutsidePress={false}` turn that off. To stop it only sometimes, such as while something is not saved, look at each request in `onOpenChange`:

```tsx
import { signal } from '@brishstack/js';
import { Dialog } from '@brishstack/primitives/dialog';

export const Note = () => {
  const [open, setOpen] = signal(false);
  const [text, setText] = signal('');
  const change = (next: boolean) => {
    if (!next && text() && !confirm('Throw your note away?')) return;
    setOpen(next);
  };

  return (
    <Dialog.Root open={open()} onOpenChange={change}>
      <Dialog.Trigger>Write a note</Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>A note</Dialog.Title>
        <textarea
          aria-label="Note"
          value={text()}
          onInput={(event) => setText(event.currentTarget.value)}
        />
      </Dialog.Content>
    </Dialog.Root>
  );
};
```

## Another element

Each part draws an element of its own. `as` names another tag, or a component of yours. `render` is a function that gets the attributes, and you draw:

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

## Accessibility notes

- While a dialog is open, the rest of the page has `inert` and `aria-hidden="true"`, and does not scroll. Regions with `aria-live` are left alone. All of it is undone when it closes.
- The ids of the content, the title and the description are made for you. An id of yours on those three is replaced, because the `aria-` attributes point to them.
- Follows the [WAI-ARIA Authoring Practices dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).
- Give every dialog a `Dialog.Title`. In development a missing one warns.
- A `Dialog.Close` with only an icon needs `labels.close`.
- In Safari on macOS, Tab skips buttons unless the user holds Option, as for the rest of the page. The focus trap still keeps focus inside.

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `Dialog.Root` | nothing | Holds the state. |
| `Dialog.Trigger` | `button` | Opens the window. |
| `Dialog.Overlay` | `div` | What lies between the page and the window. It is there only while the page behind cannot be used. |
| `Dialog.Content` | `div` | The window, at the end of the page. |
| `Dialog.Title` | `h2` | The name of the window. It needs one. |
| `Dialog.Description` | `p` | More about it, read out after the title. |
| `Dialog.Close` | `button` | Closes it. With only an icon in it, it needs a name. |

## Options

### Dialog.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `open` | `boolean` |  | Whether it is open, when you keep that. |
| `defaultOpen` | `boolean` | `false` | Whether it is open at first. |
| `onOpenChange` | `(open) => void` |  | Runs each time it should open or close. |
| `modal` | `boolean` | `true` | The page behind cannot be used: the focus stays inside, and the page does not scroll. With `false`, moving the focus out closes the dialog. |
| `closeOnEscape` | `boolean` | `true` | Escape closes it. |
| `closeOnOutsidePress` | `boolean` | `true` | A press outside closes it. |
| `labels` | `{ close }` |  | `close` is the name of a `Dialog.Close` without text. |
| `onOpenAutoFocus` | `(event) => void` |  | Runs before the focus moves in. `event.preventDefault()` leaves it where it is. |
| `onCloseAutoFocus` | `(event) => void` |  | Runs before the focus goes back. `event.preventDefault()` leaves it where it is. |
| `onEscapeKeyDown` | `(event) => void` |  | Runs when Escape is pressed. `event.preventDefault()` keeps it open. |
| `onPointerDownOutside` | `(event) => void` |  | Runs on a press outside. `event.preventDefault()` keeps it open. |
| `requireTitle` | `boolean` | `true` | Warns while you develop when there is no `Title`. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Dialog.Trigger` | `data-state` (`open`, `closed`) | `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls` |
| `Dialog.Overlay` | `data-state` (`open`, `closed`) |  |
| `Dialog.Content` | `data-state` (`open`, `closed`) | `role="dialog"`, `aria-modal`, `aria-labelledby`, `aria-describedby` |
| `Dialog.Close` |  | `aria-label` |
