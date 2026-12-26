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
