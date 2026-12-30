# Select

A button that opens a list to choose one value from. To search in a long list, use a [Combobox](combobox.md).

```tsx live
import { Select } from '@brishstack/primitives/select';

const item =
  'rounded-row px-3 py-1.5 focus:bg-soft data-[state=checked]:font-semibold';

export default () => (
  <Select.Root name="size" defaultValue="m" offset={6}>
    <Select.Trigger aria-label="Size" class="input flex w-48 justify-between">
      <Select.Value placeholder="Pick a size" />
      <span aria-hidden="true">▾</span>
    </Select.Trigger>
    <Select.Content class="card z-10 min-w-(--anchor-width) p-1.5">
      <Select.Item value="s" class={item}>
        Small
      </Select.Item>
      <Select.Item value="m" class={item}>
        Medium
      </Select.Item>
      <Select.Item value="l" class={item}>
        Large
      </Select.Item>
    </Select.Content>
  </Select.Root>
);
```

The classes are only an example: the parts have no styles of their own.

Enter, Space or an arrow opens on the chosen option; typing on the closed button chooses; Escape, Tab or an outside press closes. `Content` stays in the page while closed, with `hidden`, so the trigger can show the chosen text: style with `data-state`, and it has no exit animation. `min-width: var(--anchor-width)` makes the list at least as wide as its button.

With `name` the value submits with a form, and `required` blocks submitting while nothing is chosen. A form reset does not change the choice.

## Keys

| Key | Does |
| --- | --- |
| Enter, Space, Up, Down on the trigger | opens on the chosen option |
| a letter on the trigger | chooses without opening |
| Up, Down, Home, End | moves |
| Enter, Space | chooses |
| a letter | jumps to an option |
| Escape, Tab | closes |

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `Select.Root` | nothing | Holds the state. |
| `Select.Trigger` | `button` | The button that opens the list. Give it a name. |
| `Select.Value` | `span` | The chosen option's text, or `placeholder`. |
| `Select.Content` | `div` | The list, in the page body. It stays in the page while closed, `hidden`, so that the trigger can show the chosen option's text; style the open state with `data-state`. |
| `Select.Item` | `div` | One option. |

## Options

### Select.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` |  | What is chosen, when you keep it. |
| `defaultValue` | `string` | nothing | What is chosen at first, when the component keeps it. |
| `onValueChange` | `(value) => void` |  | Runs with the new value, each time it should change. |
| `open` | `boolean` |  | Whether it is open, when you keep that. |
| `defaultOpen` | `boolean` | `false` | Whether it is open at first. |
| `onOpenChange` | `(open) => void` |  | Runs each time it should open or close. |
| `disabled` | `boolean` | `false` | It cannot be used. |
| `required` | `boolean` | `false` | A form is not sent while it is empty. |
| `name` | `string` |  | Its name in a form. Without one, a form does not get it. |
| `placement` | `top`, `right`, `bottom`, `left`, each also with `-start` or `-end` | `'bottom-start'` | Where it stands, seen from the button. |
| `offset` | `number` | `0` | The gap to the button, in pixels. |

### Select.Value

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `placeholder` | `string` |  | What it says while nothing is chosen. |

### Select.Item

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | needed | What you get when it is chosen. |
| `disabled` | `boolean` | `false` | This one cannot be chosen. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Select.Trigger` | `data-state` (`open`, `closed`), `data-placeholder` | `role="combobox"`, `aria-haspopup="listbox"`, `aria-expanded`, `aria-controls`, `aria-required` |
| `Select.Content` | `data-state` (`open`, `closed`), `data-placement`, `--anchor-width` | `role="listbox"`, `aria-labelledby` |
| `Select.Item` | `data-state` (`checked`, `unchecked`) | `role="option"`, `aria-selected`, `aria-disabled` |

- `data-placement`: where it really stands, also when it had to go to the other side.
- `data-placeholder`: nothing is chosen or typed yet.
- `--anchor-width`: the width of what it stands next to.
