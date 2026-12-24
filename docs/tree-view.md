# TreeView

A list that nests.

```tsx
<TreeView.Root aria-label="Files" onValueChange={open}>
  <TreeView.Item value="src" label="src">
    <TreeView.Item value="src/index.ts" label="index.ts" />
  </TreeView.Item>
</TreeView.Root>
```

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
