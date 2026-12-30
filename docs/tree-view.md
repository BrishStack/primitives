# TreeView

Things inside things that open and close, such as files in folders.

```tsx live height=230
import { TreeView } from '@brishstack/primitives/tree-view';

const item =
  'outline-none [&>ul]:ps-6 [&>[data-tree-row]]:block [&>[data-tree-row]]:rounded-row [&>[data-tree-row]]:px-2 [&>[data-tree-row]]:py-1 [&[aria-expanded=true]>[data-tree-row]>span:first-child]:rotate-90 [&[aria-selected=true]>[data-tree-row]]:font-semibold [&:focus-visible>[data-tree-row]]:outline-2 [&:focus-visible>[data-tree-row]]:outline-ring';

const Arrow = () => <span class="me-1.5 inline-block">▸</span>;

export default () => (
  <TreeView.Root
    aria-label="Files"
    defaultExpanded={['src']}
    class="w-full max-w-60"
  >
    <TreeView.Item value="src" label="src" before={<Arrow />} class={item}>
      <TreeView.Item value="src/index.ts" label="index.ts" class={item} />
      <TreeView.Item value="src/theme.ts" label="theme.ts" class={item} />
    </TreeView.Item>
    <TreeView.Item value="test" label="test" before={<Arrow />} class={item}>
      <TreeView.Item
        value="test/index.test.ts"
        label="index.test.ts"
        class={item}
      />
    </TreeView.Item>
    <TreeView.Item value="readme" label="README.md" class={item} />
  </TreeView.Root>
);
```

The classes are only an example: the parts have no styles of their own.

`before` puts an icon beside the label. Each item's own row is a `[data-tree-row]`, to style apart from what is nested in it.

One tab stop. Up and Down move, Right opens a branch or enters it, Left closes it or goes to the parent, Home and End jump, Enter or Space selects, and typing a letter finds an item. `createTreeView()` holds the selection and the open branches. Children of closed branches are not rendered. An item that is given children is announced as a branch even if there are none, so give a leaf no children at all.

## Keys

| Key | Does |
| --- | --- |
| Up, Down | previous or next item |
| Right | opens a branch, or enters it |
| Left | closes it, or goes to the parent |
| Home, End | first or last |
| Enter, Space | selects |
| a letter | finds an item |
| Tab | moves on; the set is one stop |

Left and Right swap in right-to-left.

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `TreeView.Root` | `ul` | The tree. Give it a name with `aria-label`. |
| `TreeView.Item` | `li` | A node; put nodes inside it to give it children. `label` is its text, `before` an icon beside it. |

## Options

### TreeView.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` |  | What is chosen, when you keep it. |
| `defaultValue` | `string` | nothing | What is chosen at first, when the component keeps it. |
| `onValueChange` | `(value) => void` |  | Runs with the new value, each time it should change. |
| `expanded` | `string[]` |  | The `value` of each open branch, when you keep them. |
| `defaultExpanded` | `string[]` | `[]` | The branches that are open at first. |
| `onExpandedChange` | `(expanded) => void` |  | Runs with the open branches. |

### TreeView.Item

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | needed | Its own name in the set. |
| `label` | `string` | needed | Its text. |
| `before` | text or elements | nothing | Something in front of the text, such as an icon. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `TreeView.Root` |  | `role="tree"` |
| `TreeView.Item` | `data-value` | `role="treeitem"`, `aria-label`, `aria-level`, `aria-expanded`, `aria-selected` |
| a `span` in it | `data-tree-row` |  |
| a `span` in it | `data-tree-label` |  |
| a `ul` in it |  | `role="group"` |

- `data-value`: its value.
- `data-tree-row`: the line of an item, without what is nested in it.
- `data-tree-label`: the text in that line.
