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

One tab stop; Left and Right walk the bar, and switch menus while one is open. Items and keys are those of [DropdownMenu](dropdown-menu.md).
