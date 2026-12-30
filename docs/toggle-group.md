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

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `ToggleGroup.Root` | `div` | Knows what is pressed. Give it a name with `aria-label`. |
| `ToggleGroup.Item` | `button` | One of them. |

## Options

### ToggleGroup.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` or `string[]` |  | What is pressed, or a list with `multiple`, when you keep it. |
| `defaultValue` | `string` or `string[]` | nothing | What is pressed at first, or a list with `multiple`. |
| `onValueChange` | `(value) => void` |  | Runs with what is pressed (`''` for none), or the list. |
| `type` | `'multiple'`, `'single'` | `'single'` | Whether one can be pressed, or any number. |
| `disabled` | `boolean` | `false` | It cannot be used. |
| `orientation` | `'horizontal'`, `'vertical'` | `'horizontal'` | Which way it runs. The arrow keys follow. |
| `loop` | `boolean` | `true` | After the last one, an arrow key goes to the first. |

### ToggleGroup.Item

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | needed | Its own name in the set. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `ToggleGroup.Root` | `data-orientation` (`horizontal`, `vertical`) | `role="group"` |
| `ToggleGroup.Item` | `data-state` (`on`, `off`), `data-disabled` | `aria-pressed` |
