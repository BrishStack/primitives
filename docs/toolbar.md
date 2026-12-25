# Toolbar

A row of controls with one tab stop, such as the buttons above a text. A few buttons on their own need no toolbar.

```tsx live
import { signal } from '@brishstack/js';
import { Toolbar } from '@brishstack/primitives/toolbar';

export default () => {
  const [last, setLast] = signal('nothing');

  return (
    <div class="grid gap-3">
      <Toolbar.Root aria-label="History" class="flex items-center gap-2">
        <Toolbar.Button class="btn" onClick={() => setLast('undo')}>
          Undo
        </Toolbar.Button>
        <Toolbar.Button class="btn" onClick={() => setLast('redo')}>
          Redo
        </Toolbar.Button>
        <Toolbar.Separator class="h-6 w-px bg-line" />
        <Toolbar.Link href="#keys" class="link">
          Keys
        </Toolbar.Link>
      </Toolbar.Root>
      <p role="status">Pressed: {last()}</p>
    </div>
  );
};
```

The classes are only an example: the parts have no styles of their own.

Arrows, Home and End move between controls. Set `orientation="vertical"` for a column.

## Keys

| Key | Does |
| --- | --- |
| arrows along the bar | moves |
| Home, End | first or last |
| Enter, Space | activates |
| Tab | moves on; the set is one stop |

Left and Right swap in right-to-left.
