# Listbox

A list that stays in view, to choose one or several options from. In little room, use a [Select](select.md).

```tsx live
import { Listbox } from '@brishstack/primitives/listbox';

const item =
  'rounded-row px-3 py-1.5 aria-selected:bg-soft aria-selected:font-semibold';

export default () => (
  <Listbox.Root
    aria-label="Fruit"
    type="multiple"
    name="fruit"
    defaultValue={['apple']}
    class="card w-full max-w-60 p-1.5"
  >
    <Listbox.Item value="apple" class={item}>
      Apple
    </Listbox.Item>
    <Listbox.Item value="mango" class={item}>
      Mango
    </Listbox.Item>
    <Listbox.Item value="pear" class={item}>
      Pear
    </Listbox.Item>
  </Listbox.Root>
);
```

The classes are only an example: the parts have no styles of their own.

One tab stop; arrows, Home and End move; typing jumps; Space or Enter selects (toggles when `multiple`).

## Keys

| Key | Does |
| --- | --- |
| Up, Down, Home, End | moves |
| a letter | jumps to an option that starts with it |
| Enter, Space | selects, or toggles when `multiple` |
| Tab | moves on; the set is one stop |
