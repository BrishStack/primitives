# ContextMenu

A menu for an area, by right-click, the menu key or a long touch.

```tsx
<ContextMenu.Root>
  <ContextMenu.Trigger>Right-click here</ContextMenu.Trigger>
  <ContextMenu.Content aria-label="File">
    <ContextMenu.Item>Rename</ContextMenu.Item>
  </ContextMenu.Content>
</ContextMenu.Root>
```

Items and keys are those of [DropdownMenu](dropdown-menu.md). Give `Content` an `aria-label`. A touch held still for 0.7 s opens it, also on iOS. Give `Trigger` `-webkit-touch-callout: none; user-select: none` so that the system does not select text under the finger.

## Keys

| Key | Does |
| --- | --- |
| Shift+F10, menu key | opens (where the platform has them) |
| Up, Down | moves, wrapping |
| Home, End, PageUp, PageDown | first or last item |
| Enter, Space | chooses |
| Right | opens a submenu |
| Left | closes a submenu |
| a letter | jumps to an item that starts with it |
| Escape, Tab | closes |

Left and Right swap in right-to-left.
