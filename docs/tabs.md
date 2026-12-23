# Tabs

Panels shown one at a time.

```tsx
<Tabs.Root defaultValue="account">
  <Tabs.List aria-label="Settings">
    <Tabs.Trigger value="account">Account</Tabs.Trigger>
    <Tabs.Trigger value="security">Security</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Content value="account">…</Tabs.Content>
  <Tabs.Content value="security">…</Tabs.Content>
</Tabs.Root>
```

Set `defaultValue`. Arrows move between tabs (swapped in right-to-left, Up and Down when `orientation="vertical"`), Home and End jump. `activationMode="automatic"` (default) selects as focus moves; `"manual"` waits for Enter or Space. Only the selected panel is in the page. Name `List` with `aria-label`.

## Keys

| Key | Does |
| --- | --- |
| arrows along the list | moves between tabs |
| Home, End | first or last |
| Enter, Space | selects, with `activationMode="manual"` |
| Tab | into the panel |

Left and Right swap in right-to-left.
