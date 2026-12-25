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
