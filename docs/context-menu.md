# ContextMenu

A menu for an area, by right-click or the menu key.

```tsx
<ContextMenu.Root>
  <ContextMenu.Trigger>Right-click here</ContextMenu.Trigger>
  <ContextMenu.Content aria-label="File">
    <ContextMenu.Item>Rename</ContextMenu.Item>
  </ContextMenu.Content>
</ContextMenu.Root>
```

Items and keys are those of [DropdownMenu](dropdown-menu.md). Give `Content` an `aria-label`. On touch it opens when the browser fires `contextmenu` for a long press, which iOS Safari does not; offer another way there.
