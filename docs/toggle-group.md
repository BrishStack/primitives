# ToggleGroup

Related toggle buttons with one tab stop.

```tsx
<ToggleGroup.Root aria-label="Align" type="single" defaultValue="left">
  <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
  <ToggleGroup.Item value="right">Right</ToggleGroup.Item>
</ToggleGroup.Root>
```

Arrows, Home and End move; Space or Enter presses. `type="single"` (default) presses at most one; `"multiple"` any number. Name the group with `aria-label`.

## Keys

| Key | Does |
| --- | --- |
| arrows along the group | moves |
| Home, End | first or last |
| Enter, Space | presses |
| Tab | moves on; the set is one stop |

Left and Right swap in right-to-left.
