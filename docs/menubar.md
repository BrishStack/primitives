# Menubar

A row of menus, as in an application.

```tsx
<Menubar.Root aria-label="App">
  <Menubar.Menu value="file">
    <Menubar.Trigger>File</Menubar.Trigger>
    <Menubar.Content>
      <Menubar.Item>New</Menubar.Item>
    </Menubar.Content>
  </Menubar.Menu>
</Menubar.Root>
```

`offset` on `Menu` is the gap under the bar's button in px. One tab stop; Left and Right walk the bar, and switch menus while one is open. Items and keys are those of [DropdownMenu](dropdown-menu.md).

## Keys

| Key | Does |
| --- | --- |
| Left, Right | previous or next menu |
| Home, End | first or last menu |
| Enter, Space, Down on the trigger | opens on the first item (Up: on the last) |
| Up, Down | moves, wrapping |
| Home, End, PageUp, PageDown | first or last item |
| Enter, Space | chooses |
| Right | opens a submenu |
| Left | closes a submenu |
| a letter | jumps to an item that starts with it |
| Escape | closes, back to the bar |
| Tab | closes and leaves the bar |

Inside a menu, Right on an item with no submenu opens the next menu, and Left at the top level opens the previous one. Left and Right swap in right-to-left.
