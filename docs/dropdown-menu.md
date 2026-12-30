# DropdownMenu

A button that opens a menu of actions, such as Copy and Delete. To choose a value, use a [Select](select.md); for links to pages, a [NavigationMenu](navigation-menu.md).

```tsx live
import { signal } from '@brishstack/js';
import { DropdownMenu } from '@brishstack/primitives/dropdown-menu';

const menu = 'card z-10 min-w-40 p-1.5';
const item = 'rounded-row px-3 py-1.5 focus:bg-soft';

export default () => {
  const [last, setLast] = signal('nothing');

  return (
    <DropdownMenu.Root offset={6}>
      <DropdownMenu.Trigger class="btn">Actions</DropdownMenu.Trigger>
      <DropdownMenu.Content class={menu}>
        <DropdownMenu.Item onSelect={() => setLast('copy')} class={item}>
          Copy
        </DropdownMenu.Item>
        <DropdownMenu.Sub>
          <DropdownMenu.SubTrigger class={item}>
            Share ›
          </DropdownMenu.SubTrigger>
          <DropdownMenu.SubContent class={menu}>
            <DropdownMenu.Item onSelect={() => setLast('email')} class={item}>
              Email
            </DropdownMenu.Item>
            <DropdownMenu.Item onSelect={() => setLast('link')} class={item}>
              Link
            </DropdownMenu.Item>
          </DropdownMenu.SubContent>
        </DropdownMenu.Sub>
        <DropdownMenu.Item onSelect={() => setLast('delete')} class={item}>
          Delete
        </DropdownMenu.Item>
      </DropdownMenu.Content>
      <p role="status">Chosen: {last()}</p>
    </DropdownMenu.Root>
  );
};
```

The classes are only an example: the parts have no styles of their own.

Also `CheckboxItem`, `RadioGroup`/`RadioItem`, `Group`, `Label`, `Separator`. Arrows wrap, Home, End and typing jump, Right opens a submenu and Left closes it (mirrored in right-to-left), Escape closes one level, Tab closes all. Choosing closes the menu unless `onSelect` calls `preventDefault()`.

`Root` takes `placement`, and `offset`: the gap between the button and the menu in px (none by default).

While the pointer heads for an open submenu, the items it crosses are left alone. Where there is no room beside its menu, as on a phone, a submenu opens under its own row.

## Keys

| Key | Does |
| --- | --- |
| Enter, Space, Down on the trigger | opens on the first item (Up: on the last) |
| Up, Down | moves, wrapping |
| Home, End, PageUp, PageDown | first or last item |
| Enter, Space | chooses |
| Right | opens a submenu |
| Left | closes a submenu |
| a letter | jumps to an item that starts with it |
| Escape, Tab | closes |

Left and Right swap in right-to-left.

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `DropdownMenu.Root` | nothing | Holds the state. |
| `DropdownMenu.Trigger` | `button` | Opens and closes it. |
| `DropdownMenu.Content` | `div` | The menu, at the end of the page while it is open. |
| `DropdownMenu.Item` | `div` | Something to choose. |
| `DropdownMenu.CheckboxItem` | `div` | An item that is ticked or not. |
| `DropdownMenu.RadioGroup` | `div` | Items of which one is chosen. |
| `DropdownMenu.RadioItem` | `div` | One of a `RadioGroup`. |
| `DropdownMenu.Group` | `div` | Items that belong together. |
| `DropdownMenu.Label` | `div` | A heading for the items after it. It cannot be chosen. |
| `DropdownMenu.Separator` | `div` | A line between items. |
| `DropdownMenu.Sub` | nothing | A menu inside the menu: its `SubTrigger` and `SubContent`. |
| `DropdownMenu.SubTrigger` | `div` | The item that opens the inner menu. |
| `DropdownMenu.SubContent` | `div` | The inner menu. |

## Options

### DropdownMenu.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `open` | `boolean` |  | Whether it is open, when you keep that. |
| `defaultOpen` | `boolean` | `false` | Whether it is open at first. |
| `onOpenChange` | `(open) => void` |  | Runs each time it should open or close. |
| `placement` | `top`, `right`, `bottom`, `left`, each also with `-start` or `-end` | `'bottom-start'` | Where it stands, seen from the button. |
| `offset` | `number` | `0` | The gap to the button, in pixels. |

### DropdownMenu.Item

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `onSelect` | `(event) => void` |  | Runs when it is chosen, by a click or a key. `event.preventDefault()` keeps the menu open. |
| `disabled` | `boolean` | `false` | This one cannot be chosen. |

### DropdownMenu.CheckboxItem

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `checked` | `boolean` | `false` | Whether it is ticked. You keep this. |
| `onCheckedChange` | `(checked) => void` |  | Runs with the new state. |
| `onSelect` | `(event) => void` |  | Runs when it is chosen, by a click or a key. `event.preventDefault()` keeps the menu open. |
| `disabled` | `boolean` | `false` | It cannot be used. |

### DropdownMenu.RadioGroup

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` |  | The `value` of the chosen `RadioItem`. You keep this. |
| `onValueChange` | `(value) => void` |  | Runs with the `value` that was chosen. |

### DropdownMenu.RadioItem

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | needed | Its own name in the group. |
| `onSelect` | `(event) => void` |  | Runs when it is chosen, by a click or a key. `event.preventDefault()` keeps the menu open. |
| `disabled` | `boolean` | `false` | It cannot be used. |

### DropdownMenu.SubTrigger

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | It cannot be used. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `DropdownMenu.Trigger` | `data-state` (`open`, `closed`) | `aria-haspopup="menu"`, `aria-expanded`, `aria-controls` |
| `DropdownMenu.Content` | `data-state` (`open`, `closed`), `data-placement`, `--anchor-width` | `role="menu"`, `aria-labelledby`, `aria-orientation="vertical"` |
| `DropdownMenu.Item` | `data-disabled` | `role="menuitem"`, `aria-disabled` |
| `DropdownMenu.CheckboxItem` | `data-disabled`, `data-state` (`checked`, `unchecked`) | `role="menuitemcheckbox"`, `aria-disabled`, `aria-checked` |
| `DropdownMenu.RadioGroup` |  | `role="group"` |
| `DropdownMenu.RadioItem` | `data-disabled`, `data-state` (`checked`, `unchecked`) | `role="menuitemradio"`, `aria-disabled`, `aria-checked` |
| `DropdownMenu.Group` |  | `role="group"` |
| `DropdownMenu.Separator` |  | `role="separator"` |
| `DropdownMenu.SubTrigger` | `data-state` (`open`, `closed`) | `role="menuitem"`, `aria-haspopup="menu"`, `aria-expanded`, `aria-disabled` |
| `DropdownMenu.SubContent` | `data-state` (`open`, `closed`), `data-placement` | `role="menu"`, `aria-labelledby`, `aria-orientation="vertical"` |

- `data-placement`: where it really stands, also when it had to go to the other side.
- `--anchor-width`: the width of what it stands next to.
