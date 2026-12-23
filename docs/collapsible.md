# Collapsible

A section that shows and hides.

```tsx
<Collapsible.Root>
  <Collapsible.Trigger>Details</Collapsible.Trigger>
  <Collapsible.Content>…</Collapsible.Content>
</Collapsible.Root>
```

`Content` is removed when closed, after its exit animation. It sets `--bs-collapsible-content-height` for animating height. Margins on its first and last child count towards that height once the content clips, so put spacing inside as padding. Attributes: `aria-expanded`, `aria-controls`, `data-state`.

## Keys

| Key | Does |
| --- | --- |
| Enter, Space | shows or hides |
