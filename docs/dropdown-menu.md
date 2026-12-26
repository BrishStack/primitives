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
