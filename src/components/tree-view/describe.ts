import { childrenOf, describe, part } from '../../internal/describe.js';
import { createTreeView, type TreeItemOptions, type TreeViewApi, type TreeViewOptions } from './create-tree-view.js';

export type TreeViewRootOptions = Omit<TreeViewOptions, 'value' | 'expanded'> & {
  value?: string | undefined;
  expanded?: string[] | undefined;
};
type Inside = TreeViewApi & { level?: number };

/** A list that nests. Name `Root` with `aria-label`. */
export const treeViewParts = describe<TreeViewRootOptions>()({
  name: 'TreeView',
  create: createTreeView,
  live: ['value', 'expanded'],
  root: part('ul', (tree: TreeViewApi, _: TreeViewRootOptions) => ({ props: tree.getRootProps() }), {
    own: ['value', 'defaultValue', 'onValueChange', 'expanded', 'defaultExpanded', 'onExpandedChange'],
    yields: ['role'],
  }),
  parts: {
    /** A node; put nodes inside it to give it children. `label` is its text, `before` an icon beside it. */
    Item: part(
      'li',
      (tree: Inside, user: TreeItemOptions & { before?: unknown }) => {
        const level = tree.level ?? 1;
        // Asking whether there are children must not build them.
        const branch = () => 'children' in user;
        return {
          props: tree.getItemProps(user, level, branch),
          provide: { ...tree, level: level + 1 } satisfies Inside,
          inside: [
            {
              tag: 'span' as const,
              props: { 'data-tree-row': '' },
              inside: [
                { content: () => user.before },
                { tag: 'span' as const, props: { 'data-tree-label': '' }, inside: [() => user.label] },
              ],
            },
            {
              tag: 'ul' as const,
              props: { role: 'group' as const },
              when: () => branch() && tree.expanded(user.value),
              inside: [childrenOf(user)],
            },
          ],
        };
      },
      { own: ['value', 'label', 'before'], yields: ['role'] },
    ),
  },
});
