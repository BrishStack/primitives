# DropdownMenu

A button that opens a menu of actions.

```tsx
<DropdownMenu.Root>
  <DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
  <DropdownMenu.Content>
    <DropdownMenu.Item onSelect={copy}>Copy</DropdownMenu.Item>
    <DropdownMenu.Sub>
      <DropdownMenu.SubTrigger>Share</DropdownMenu.SubTrigger>
      <DropdownMenu.SubContent>
        <DropdownMenu.Item>Email</DropdownMenu.Item>
      </DropdownMenu.SubContent>
    </DropdownMenu.Sub>
  </DropdownMenu.Content>
</DropdownMenu.Root>
```

Also `CheckboxItem`, `RadioGroup`/`RadioItem`, `Group`, `Label`, `Separator`. Arrows wrap, Home, End and typing jump, Right opens a submenu and Left closes it (mirrored in right-to-left), Escape closes one level, Tab closes all. Choosing closes the menu unless `onSelect` calls `preventDefault()`.

`Root` takes `placement`, and `offset`: the gap between the button and the menu in px (none by default).

While the pointer heads for an open submenu, the items it crosses are left alone.

## Keys

| Key | Does |
| --- | --- |
| Enter, Space, Down on the trigger | opens on the first item (Up: on the last) |
| Up, Down | moves, wrapping |
| Home, End, PageUp, PageDown | first or last item |
| Enter, Space | chooses |
| Right | opens a submenu |
| Left | closes a submenu |
| a letter | jumps to an item that starts with it |
| Escape, Tab | closes |

Left and Right swap in right-to-left.
