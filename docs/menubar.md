# Menubar

A row of menus, as at the top of a desktop application. For the links of a website, use a [NavigationMenu](navigation-menu.md).

```tsx live
import { signal } from '@brishstack/js';
import { Menubar } from '@brishstack/primitives/menubar';

const menu = 'card z-10 min-w-40 p-1.5';
const item = 'rounded-row px-3 py-1.5 focus:bg-soft';

export default () => {
  const [last, setLast] = signal('nothing');

  return (
    <div class="grid gap-3">
      <Menubar.Root aria-label="Editor" class="flex gap-1">
        <Menubar.Menu value="file" offset={6}>
          <Menubar.Trigger class="btn">File</Menubar.Trigger>
          <Menubar.Content class={menu}>
            <Menubar.Item onSelect={() => setLast('new')} class={item}>
              New
            </Menubar.Item>
            <Menubar.Item onSelect={() => setLast('open')} class={item}>
              Open
            </Menubar.Item>
          </Menubar.Content>
        </Menubar.Menu>
        <Menubar.Menu value="edit" offset={6}>
          <Menubar.Trigger class="btn">Edit</Menubar.Trigger>
          <Menubar.Content class={menu}>
            <Menubar.Item onSelect={() => setLast('undo')} class={item}>
              Undo
            </Menubar.Item>
          </Menubar.Content>
        </Menubar.Menu>
      </Menubar.Root>
      <p role="status">Chosen: {last()}</p>
    </div>
  );
};
```

The classes are only an example: the parts have no styles of their own.

`offset` on `Menu` is the gap under the bar's button in px. One tab stop; Left and Right walk the bar, and switch menus while one is open. Items and keys are those of [DropdownMenu](dropdown-menu.md).

## Keys

| Key | Does |
| --- | --- |
| Left, Right | previous or next menu |
| Home, End | first or last menu |
| Enter, Space, Down on the trigger | opens on the first item (Up: on the last) |
| Up, Down | moves, wrapping |
| Home, End, PageUp, PageDown | first or last item |
| Enter, Space | chooses |
| Right | opens a submenu |
| Left | closes a submenu |
| a letter | jumps to an item that starts with it |
| Escape | closes, back to the bar |
| Tab | closes and leaves the bar |

Inside a menu, Right on an item with no submenu opens the next menu, and Left at the top level opens the previous one. Left and Right swap in right-to-left.

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `Menubar.Root` | `div` | The bar. |
| `Menubar.Menu` | nothing | One menu of the bar: its `Trigger` and `Content`. `offset` is the gap between them, in px. |
| `Menubar.Trigger` | `button` | The button in the bar. |
| `Menubar.Content` | `div` | The menu, at the end of the page while it is open. |
| `Menubar.Item` | `div` | Something to choose. |
| `Menubar.CheckboxItem` | `div` | An item that is ticked or not. |
| `Menubar.RadioGroup` | `div` | Items of which one is chosen. |
| `Menubar.RadioItem` | `div` | One of a `RadioGroup`. |
| `Menubar.Group` | `div` | Items that belong together. |
| `Menubar.Label` | `div` | A heading for the items after it. It cannot be chosen. |
| `Menubar.Separator` | `div` | A line between items. |
| `Menubar.Sub` | nothing | A menu inside the menu: its `SubTrigger` and `SubContent`. |
| `Menubar.SubTrigger` | `div` | The item that opens the inner menu. |
| `Menubar.SubContent` | `div` | The inner menu. |

## Options

### Menubar.Menu

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | needed | Its own name in the bar. |
| `offset` | `number` | `0` | The gap to the button, in pixels. |

### Menubar.Item

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `onSelect` | `(event) => void` |  | Runs when it is chosen, by a click or a key. `event.preventDefault()` keeps the menu open. |
| `disabled` | `boolean` | `false` | This one cannot be chosen. |

### Menubar.CheckboxItem

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `checked` | `boolean` | `false` | Whether it is ticked. You keep this. |
| `onCheckedChange` | `(checked) => void` |  | Runs with the new state. |
| `onSelect` | `(event) => void` |  | Runs when it is chosen, by a click or a key. `event.preventDefault()` keeps the menu open. |
| `disabled` | `boolean` | `false` | It cannot be used. |

### Menubar.RadioGroup

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` |  | The `value` of the chosen `RadioItem`. You keep this. |
| `onValueChange` | `(value) => void` |  | Runs with the `value` that was chosen. |

### Menubar.RadioItem

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | needed | Its own name in the group. |
| `onSelect` | `(event) => void` |  | Runs when it is chosen, by a click or a key. `event.preventDefault()` keeps the menu open. |
| `disabled` | `boolean` | `false` | It cannot be used. |

### Menubar.SubTrigger

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | It cannot be used. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Menubar.Root` |  | `role="menubar"` |
| `Menubar.Trigger` | `data-state` (`open`, `closed`) | `role="menuitem"`, `aria-haspopup="menu"`, `aria-expanded` |
| `Menubar.Content` | `data-state` (`open`, `closed`), `data-placement`, `--anchor-width` | `role="menu"`, `aria-labelledby`, `aria-orientation="vertical"` |
| `Menubar.Item` | `data-disabled` | `role="menuitem"`, `aria-disabled` |
| `Menubar.CheckboxItem` | `data-disabled`, `data-state` (`checked`, `unchecked`) | `role="menuitemcheckbox"`, `aria-disabled`, `aria-checked` |
| `Menubar.RadioGroup` |  | `role="group"` |
| `Menubar.RadioItem` | `data-disabled`, `data-state` (`checked`, `unchecked`) | `role="menuitemradio"`, `aria-disabled`, `aria-checked` |
| `Menubar.Group` |  | `role="group"` |
| `Menubar.Separator` |  | `role="separator"` |
| `Menubar.SubTrigger` | `data-state` (`open`, `closed`) | `role="menuitem"`, `aria-haspopup="menu"`, `aria-expanded`, `aria-disabled` |
| `Menubar.SubContent` | `data-state` (`open`, `closed`), `data-placement` | `role="menu"`, `aria-labelledby`, `aria-orientation="vertical"` |

- `data-placement`: where it really stands, also when it had to go to the other side.
- `--anchor-width`: the width of what it stands next to.
