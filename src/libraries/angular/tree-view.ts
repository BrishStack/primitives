// Written by `npm run angular`, from `src/components/tree-view`.
import { Component, Directive, type TemplateRef, input, output } from '@angular/core';
import { treeViewParts } from '../../components/tree-view/describe.js';
import { INSIDE, type Option, PARTS_OF_INNER, Piece, Repeated, type Told, provides } from './make.js';

@Directive({
  selector: '[bsTreeView]',
  providers: provides(() => TreeViewRoot, 'TreeView'),
})
export class TreeViewRoot extends Piece {
  protected readonly $of = [treeViewParts, 'Root'] as const;
  readonly defaultValue = input<Option<typeof treeViewParts, 'Root', 'defaultValue'>>();
  readonly valueChange = output<Told<typeof treeViewParts, 'Root', 'onValueChange'>>();
  readonly defaultExpanded = input<Option<typeof treeViewParts, 'Root', 'defaultExpanded'>>();
  readonly expandedChange = output<Told<typeof treeViewParts, 'Root', 'onExpandedChange'>>();
  readonly value = input<Option<typeof treeViewParts, 'Root', 'value'>>();
  readonly expanded = input<Option<typeof treeViewParts, 'Root', 'expanded'>>();
}

/** A node; put nodes inside it to give it children. `label` is its text, `before` an icon beside it. */
@Component({
  selector: '[bsTreeViewItem]',
  template: INSIDE,
  imports: [PARTS_OF_INNER],
  providers: provides(() => TreeViewItem, 'TreeView'),
})
export class TreeViewItem extends Repeated {
  protected readonly $of = [treeViewParts, 'Item'] as const;
  readonly value = input.required<Option<typeof treeViewParts, 'Item', 'value'>>();
  /** Its text. */
  readonly label = input.required<Option<typeof treeViewParts, 'Item', 'label'>>();
  readonly before = input<TemplateRef<unknown>>();
}

/** A list that nests. Name `Root` with `aria-label`. */
export const TreeView = [TreeViewRoot, TreeViewItem] as const;
