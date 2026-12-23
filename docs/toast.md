# Toast

Short messages that leave on their own.

```tsx
const toaster = createToaster({ duration: 5000, max: 5 });

<Toast.Viewport toaster={toaster} label="Notifications">
  {(toast) => (
    <Toast.Root toast={toast}>
      <Toast.Title>{toast.title}</Toast.Title>
      <Toast.Close aria-label="Dismiss">x</Toast.Close>
    </Toast.Root>
  )}
</Toast.Viewport>;

toaster.add({ title: 'Saved' });
```

Render the viewport early, so that screen readers hear the first toast. Toasts are announced politely; `urgent: true` makes one an alert. Timers wait while the pointer or focus is on the list; Escape closes the focused toast. Do not put the only route to an action in a toast.

## Keys

| Key | Does |
| --- | --- |
| Tab | reaches a toast and its buttons |
| Escape | dismisses the focused toast |
