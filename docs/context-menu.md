# ContextMenu

A menu of actions for an area, opened by right-click, the menu key or a long touch. Offer the same actions in a visible place too, as nothing shows that it is there.

```tsx live
import { signal } from '@brishstack/js';
import { ContextMenu } from '@brishstack/primitives/context-menu';

const item = 'rounded-row px-3 py-1.5 focus:bg-soft';

export default () => {
  const [text, setText] = signal('Right-click here, or hold');

  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger
        tabindex={0}
        class="border border-dashed border-edge p-10"
      >
        {text()}
      </ContextMenu.Trigger>
      <ContextMenu.Content aria-label="File" class="card z-10 min-w-40 p-1.5">
        <ContextMenu.Item onSelect={() => setText('Renamed')} class={item}>
          Rename
        </ContextMenu.Item>
        <ContextMenu.Item onSelect={() => setText('Deleted')} class={item}>
          Delete
        </ContextMenu.Item>
      </ContextMenu.Content>
    </ContextMenu.Root>
  );
};
```

The classes are only an example: the parts have no styles of their own.

Items and keys are those of [DropdownMenu](dropdown-menu.md). Give `Content` an `aria-label`. A touch held still for 0.7 s opens it, also on iOS. Give `Trigger` `-webkit-touch-callout: none; user-select: none` so that the system does not select text under the finger.

## Keys

| Key | Does |
| --- | --- |
| Shift+F10, menu key | opens (where the platform has them) |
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
| `ContextMenu.Root` | nothing | Holds the state. |
| `ContextMenu.Trigger` | `div` | The area that has the menu: right-click, Shift+F10, the menu key or a long touch opens it. |
| `ContextMenu.Content` | `div` | The menu, at the end of the page while it is open. |
| `ContextMenu.Item` | `div` | Something to choose. |
| `ContextMenu.CheckboxItem` | `div` | An item that is ticked or not. |
| `ContextMenu.RadioGroup` | `div` | Items of which one is chosen. |
| `ContextMenu.RadioItem` | `div` | One of a `RadioGroup`. |
| `ContextMenu.Group` | `div` | Items that belong together. |
| `ContextMenu.Label` | `div` | A heading for the items after it. It cannot be chosen. |
| `ContextMenu.Separator` | `div` | A line between items. |
| `ContextMenu.Sub` | nothing | A menu inside the menu: its `SubTrigger` and `SubContent`. |
| `ContextMenu.SubTrigger` | `div` | The item that opens the inner menu. |
| `ContextMenu.SubContent` | `div` | The inner menu. |

## Options

### ContextMenu.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `open` | `boolean` |  | Whether it is open, when you keep that. |
| `onOpenChange` | `(open) => void` |  | Runs each time it should open or close. |

### ContextMenu.Item

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `onSelect` | `(event) => void` |  | Runs when it is chosen, by a click or a key. `event.preventDefault()` keeps the menu open. |
| `disabled` | `boolean` | `false` | This one cannot be chosen. |

### ContextMenu.CheckboxItem

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `checked` | `boolean` | `false` | Whether it is ticked. You keep this. |
| `onCheckedChange` | `(checked) => void` |  | Runs with the new state. |
| `onSelect` | `(event) => void` |  | Runs when it is chosen, by a click or a key. `event.preventDefault()` keeps the menu open. |
| `disabled` | `boolean` | `false` | It cannot be used. |

### ContextMenu.RadioGroup

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` |  | The `value` of the chosen `RadioItem`. You keep this. |
| `onValueChange` | `(value) => void` |  | Runs with the `value` that was chosen. |

### ContextMenu.RadioItem

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | needed | Its own name in the group. |
| `onSelect` | `(event) => void` |  | Runs when it is chosen, by a click or a key. `event.preventDefault()` keeps the menu open. |
| `disabled` | `boolean` | `false` | It cannot be used. |

### ContextMenu.SubTrigger

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | It cannot be used. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `ContextMenu.Trigger` | `data-state` (`open`, `closed`) |  |
| `ContextMenu.Content` | `data-state` (`open`, `closed`), `data-placement`, `--anchor-width` | `role="menu"`, `aria-labelledby`, `aria-orientation="vertical"` |
| `ContextMenu.Item` | `data-disabled` | `role="menuitem"`, `aria-disabled` |
| `ContextMenu.CheckboxItem` | `data-disabled`, `data-state` (`checked`, `unchecked`) | `role="menuitemcheckbox"`, `aria-disabled`, `aria-checked` |
| `ContextMenu.RadioGroup` |  | `role="group"` |
| `ContextMenu.RadioItem` | `data-disabled`, `data-state` (`checked`, `unchecked`) | `role="menuitemradio"`, `aria-disabled`, `aria-checked` |
| `ContextMenu.Group` |  | `role="group"` |
| `ContextMenu.Separator` |  | `role="separator"` |
| `ContextMenu.SubTrigger` | `data-state` (`open`, `closed`) | `role="menuitem"`, `aria-haspopup="menu"`, `aria-expanded`, `aria-disabled` |
| `ContextMenu.SubContent` | `data-state` (`open`, `closed`), `data-placement` | `role="menu"`, `aria-labelledby`, `aria-orientation="vertical"` |

- `data-placement`: where it really stands, also when it had to go to the other side.
- `--anchor-width`: the width of what it stands next to.
