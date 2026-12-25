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
