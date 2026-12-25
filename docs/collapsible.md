# Collapsible

One section that shows and hides, for details that few people need. For several of them, use an [Accordion](accordion.md).

```tsx live
import { Collapsible } from '@brishstack/primitives/collapsible';

export default () => (
  <Collapsible.Root class="w-full max-w-xs">
    <Collapsible.Trigger class="btn">Delivery details</Collapsible.Trigger>
    <Collapsible.Content class="pt-3">
      Between 9 and 12. Someone must be at home.
    </Collapsible.Content>
  </Collapsible.Root>
);
```

The classes are only an example: the parts have no styles of their own.

`Content` is removed when closed, after its exit animation. It sets `--bs-collapsible-content-height` for animating height. Margins on its first and last child count towards that height once the content clips, so put spacing inside as padding. Attributes: `aria-expanded`, `aria-controls`, `data-state`.

## Keys

| Key | Does |
| --- | --- |
| Enter, Space | shows or hides |
