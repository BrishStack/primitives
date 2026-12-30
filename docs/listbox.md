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

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `Listbox.Root` | `div` | The list. Give it a name with `aria-label`. |
| `Listbox.Item` | `div` | One of them. |

## Options

### Listbox.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` or `string[]` |  | What is chosen, or a list with `multiple`, when you keep it. |
| `defaultValue` | `string` or `string[]` | nothing | What is chosen at first, or a list with `multiple`. |
| `onValueChange` | `(value) => void` |  | Runs with what is chosen, or the list. |
| `type` | `'multiple'`, `'single'` | `'single'` | Whether one can be chosen, or any number. |
| `disabled` | `boolean` | `false` | It cannot be used. |
| `name` | `string` |  | Its name in a form. Without one, a form does not get it. |

### Listbox.Item

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | needed | Its own name in the set. |
| `disabled` | `boolean` | `false` | This one cannot be chosen. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Listbox.Root` |  | `role="listbox"`, `aria-multiselectable`, `aria-disabled` |
| `Listbox.Item` | `data-state` (`checked`, `unchecked`) | `role="option"`, `aria-selected`, `aria-disabled` |
