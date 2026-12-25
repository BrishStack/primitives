# ToggleGroup

Related buttons that stay pressed, with one tab stop, such as the alignment of a text.

```tsx live
import { ToggleGroup } from '@brishstack/primitives/toggle-group';

const item = 'btn data-[state=on]:bg-primary data-[state=on]:text-on-primary';

export default () => (
  <ToggleGroup.Root
    aria-label="Align"
    type="single"
    defaultValue="left"
    class="flex gap-1"
  >
    <ToggleGroup.Item value="left" class={item}>
      Left
    </ToggleGroup.Item>
    <ToggleGroup.Item value="center" class={item}>
      Center
    </ToggleGroup.Item>
    <ToggleGroup.Item value="right" class={item}>
      Right
    </ToggleGroup.Item>
  </ToggleGroup.Root>
);
```

The classes are only an example: the parts have no styles of their own.

Arrows, Home and End move; Space or Enter presses. `type="single"` (default) presses at most one; `"multiple"` any number. Name the group with `aria-label`.

## Keys

| Key | Does |
| --- | --- |
| arrows along the group | moves |
| Home, End | first or last |
| Enter, Space | presses |
| Tab | moves on; the set is one stop |

Left and Right swap in right-to-left.
