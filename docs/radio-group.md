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

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `RadioGroup.Root` | `div` | Holds the state. |
| `RadioGroup.Item` | `button` | One round button. |
| `RadioGroup.Indicator` | `span` | Rendered only in the checked item. |

## Options

### RadioGroup.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` |  | The `value` of the chosen item, when you keep it. |
| `defaultValue` | `string` | nothing | What is chosen at first, when the component keeps it. |
| `onValueChange` | `(value) => void` |  | Runs with the new value, each time it should change. |
| `disabled` | `boolean` | `false` | It cannot be used. |
| `required` | `boolean` | `false` | A form is not sent while it is empty. |
| `orientation` | `'horizontal'`, `'vertical'` |  | Which way it runs, for screen readers and your style. All four arrows work. |
| `loop` | `boolean` | `true` | After the last one, an arrow key goes to the first. |
| `name` | `string` |  | Its name in a form. Without one, a form does not get it. |

### RadioGroup.Item

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | needed | Its own name in the set. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `RadioGroup.Root` | `data-orientation` (`horizontal`, `vertical`) | `role="radiogroup"`, `aria-orientation` (`horizontal`, `vertical`), `aria-required` |
| `RadioGroup.Item` | `data-state` (`checked`, `unchecked`), `data-disabled` | `role="radio"`, `aria-checked` |
| `RadioGroup.Indicator` | `data-state="checked"` |  |
