# Command

A list of actions narrowed by typing, so that people find what an app can do without its menus.

```tsx live height=320
import { signal } from '@brishstack/js';
import { Command } from '@brishstack/primitives/command';

const item = 'rounded-row px-3 py-1.5 data-highlighted:bg-soft';

export default () => {
  const [last, setLast] = signal('nothing');

  return (
    <div class="grid w-full max-w-xs gap-3">
      <Command.Root label="Commands" class="card p-1.5">
        <Command.Input placeholder="Type a command" class="input" />
        <Command.List class="pt-1.5">
          <Command.Group
            heading="File"
            class="[&>[data-command-heading]]:px-3 [&>[data-command-heading]]:text-quiet"
          >
            <Command.Item
              value="new"
              keywords={['create']}
              onSelect={setLast}
              class={item}
            >
              New file
            </Command.Item>
            <Command.Item value="open" onSelect={setLast} class={item}>
              Open file
            </Command.Item>
            <Command.Item value="print" onSelect={setLast} class={item}>
              Print
            </Command.Item>
          </Command.Group>
        </Command.List>
        <Command.Empty class="px-3">No results</Command.Empty>
      </Command.Root>
      <p role="status">Chosen: {last()}</p>
    </div>
  );
};
```

The classes are only an example: the parts have no styles of their own.

Focus stays in the input; Up and Down move the highlight, Enter runs it. Items match their text, value and keywords; `filter` replaces that. If your app narrows the list itself, pass `filter={() => true}`; `Empty` still shows once something is typed and no item is left. Put it in a `Dialog` for a command palette.

## Keys

| Key | Does |
| --- | --- |
| Up, Down | moves the highlight |
| Enter | runs the highlighted item |

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `Command.Root` | `div` | Holds the state. |
| `Command.Input` | `input` | The text field. It keeps the focus. |
| `Command.List` | `div` | The list of results. |
| `Command.Item` | `div` | One of them. |
| `Command.Group` | `div` | Items under a heading; hidden when none of them match. |
| `Command.Empty` | `div` | Shown, and read out, when nothing matches. Put it beside `List`, not inside it. |

## Options

### Command.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `filter` | `(query, value, keywords, text) => boolean` | its text, value or keywords contain what is typed | Return `true` for what should show. It gets the typed text and the `value`, `keywords` and text of an item. |
| `label` | `string` | needed | Its name for screen readers. |

### Command.Item

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | needed | Its own name in the set. |
| `keywords` | `string[]` | none | More words that find it. |
| `disabled` | `boolean` | `false` | This one cannot be chosen. |
| `onSelect` | `(value) => void` |  | Runs when it is chosen, with its `value`. |

### Command.Group

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `heading` | `string` | needed | The text above the group. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Command.Input` |  | `role="combobox"`, `aria-label`, `aria-expanded`, `aria-controls`, `aria-autocomplete="list"`, `aria-activedescendant` |
| `Command.List` |  | `role="listbox"`, `aria-label` |
| `Command.Item` | `data-highlighted` | `role="option"`, `aria-selected`, `aria-disabled` |
| `Command.Group` |  | `role="group"`, `aria-labelledby` |
| a `div` in it | `data-command-heading` | `role="presentation"` |
| `Command.Empty` |  | `role="status"` |

- `data-highlighted`: the arrow keys or the mouse are on it.
- `data-command-heading`: the text above a group.
