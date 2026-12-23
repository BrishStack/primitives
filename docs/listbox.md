# Listbox

A list to choose from.

```tsx
<Listbox.Root aria-label="Fruit" type="multiple" name="fruit">
  <Listbox.Item value="apple">Apple</Listbox.Item>
</Listbox.Root>
```

One tab stop; arrows, Home and End move; typing jumps; Space or Enter selects (toggles when `multiple`).

## Keys

| Key | Does |
| --- | --- |
| Up, Down, Home, End | moves |
| a letter | jumps to an option that starts with it |
| Enter, Space | selects, or toggles when `multiple` |
| Tab | moves on; the set is one stop |
