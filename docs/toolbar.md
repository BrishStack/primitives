# Toolbar

A row of controls with one tab stop.

```tsx
<Toolbar.Root aria-label="Formatting">
  <Toolbar.Button>Bold</Toolbar.Button>
  <Toolbar.Separator />
  <Toolbar.Link href="#help">Help</Toolbar.Link>
</Toolbar.Root>
```

Arrows, Home and End move between controls. Set `orientation="vertical"` for a column.

## Keys

| Key | Does |
| --- | --- |
| arrows along the bar | moves |
| Home, End | first or last |
| Enter, Space | activates |
| Tab | moves on; the set is one stop |

Left and Right swap in right-to-left.
