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
