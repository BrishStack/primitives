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

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `Toolbar.Root` | `div` | The row. Give it a name with `aria-label`. |
| `Toolbar.Button` | `button` | A button in the row. |
| `Toolbar.Link` | `a` | A link in the row. |
| `Toolbar.Separator` | `div` | A line between groups: it runs across the toolbar. |

## Options

### Toolbar.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `orientation` | `'horizontal'`, `'vertical'` | `'horizontal'` | Which way it runs. The arrow keys follow. |
| `loop` | `boolean` | `true` | After the last one, an arrow key goes to the first. |

### Toolbar.Link

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | It cannot be used. |

### Toolbar.Separator

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `orientation` | `'horizontal'`, `'vertical'` | `'horizontal'` | Which way it runs. The arrow keys follow. |
| `decorative` | `boolean` | `false` | It is there only for the eye, and screen readers skip it. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Toolbar.Root` |  | `role="toolbar"`, `aria-orientation` (`horizontal`, `vertical`) |
| `Toolbar.Separator` | `data-orientation` (`horizontal`, `vertical`) | `role` (`none`, `separator`), `aria-orientation="vertical"` |
