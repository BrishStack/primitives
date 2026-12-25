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
