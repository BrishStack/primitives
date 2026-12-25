# HoverCard

A preview of where a link leads, such as a person's profile, on hover or focus.

```tsx live
import { HoverCard } from '@brishstack/primitives/hover-card';

export default () => (
  <p>
    Written by{' '}
    <HoverCard.Root openDelay={300} offset={6}>
      <HoverCard.Trigger href="#ada" class="link">
        Ada
      </HoverCard.Trigger>
      <HoverCard.Content class="card z-10 p-3">
        Mathematician. Joined 2024.
      </HoverCard.Content>
    </HoverCard.Root>
  </p>
);
```

The classes are only an example: the parts have no styles of their own.

It is for extra, sighted-user convenience: touch users do not get it and it is not announced, so keep everything in it available on the linked page. Escape closes it.

It opens after `openDelay` (700 ms) and closes `closeDelay` (300 ms) after the pointer has left. Keyboard focus opens it at once. `placement` (`bottom`) and `offset` (0) are those of [Popover](popover.md).

## Keys

| Key | Does |
| --- | --- |
| Tab to the trigger | opens it |
| Escape | closes it |
