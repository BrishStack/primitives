# RadioGroup

One choice of a few, all in view. For a long list, use a [Select](select.md).

```tsx live
import { For } from '@brishstack/js';
import { RadioGroup } from '@brishstack/primitives/radio-group';

const sizes = [
  { value: 's', name: 'Small' },
  { value: 'm', name: 'Medium' },
  { value: 'l', name: 'Large' },
];

export default () => (
  <RadioGroup.Root
    aria-label="Size"
    name="size"
    defaultValue="m"
    class="grid gap-3"
  >
    <For each={sizes}>
      {(size) => (
        <RadioGroup.Item value={size.value} class="flex items-center gap-2">
          <span class="grid size-5 place-items-center rounded-full border border-edge">
            <RadioGroup.Indicator class="size-2.5 rounded-full bg-primary" />
          </span>
          {size.name}
        </RadioGroup.Item>
      )}
    </For>
  </RadioGroup.Root>
);
```

The classes are only an example: the parts have no styles of their own.

Arrows move and choose, as native radios do (all four arrows; left and right swap in right-to-left). One tab stop. With `name` it submits with a form, honours `required` and `disabled`, and a reset puts it back to `defaultValue`. Name the group with `aria-label`.

## Keys

| Key | Does |
| --- | --- |
| arrows | moves and chooses, wrapping |
| Home, End | first or last |
| Tab | moves on; the set is one stop |

Left and Right swap in right-to-left.
