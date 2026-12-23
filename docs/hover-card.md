# HoverCard

A preview of where a link leads, on hover or focus.

```tsx
<HoverCard.Root openDelay={500}>
  <HoverCard.Trigger href="/users/ada">Ada</HoverCard.Trigger>
  <HoverCard.Content>Mathematician. Joined 2024.</HoverCard.Content>
</HoverCard.Root>
```

It is for extra, sighted-user convenience: touch users do not get it and it is not announced, so keep everything in it available on the linked page. Escape closes it.

## Keys

| Key | Does |
| --- | --- |
| Tab to the trigger | opens it |
| Escape | closes it |
