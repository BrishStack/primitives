import { effect, signal, untrack } from '@brishstack/signals';
import { createControllable } from '../../internal/controllable.js';
import { createTypeahead } from '../../internal/typeahead.js';
import { whileThere } from '../../internal/while-there.js';

export interface TreeViewOptions {
  value?: (() => string | undefined) | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  expanded?: (() => string[] | undefined) | undefined;
  defaultExpanded?: string[] | undefined;
  onExpandedChange?: ((expanded: string[]) => void) | undefined;
}

export interface TreeItemOptions {
  value: string;
  /** Its text. */
  label: string;
}

export type TreeViewApi = ReturnType<typeof createTreeView>;

const itemsIn = (tree: Element): HTMLElement[] => [...tree.querySelectorAll<HTMLElement>('[role="treeitem"]')];

/** The selected item of a tree and the branches that are open. */
export function createTreeView(options: TreeViewOptions = {}) {
  const [selected, setSelected] = createControllable<string | undefined>({
    value: () => options.value?.(),
    defaultValue: options.defaultValue,
    onChange: (next) => next !== undefined && options.onValueChange?.(next),
  });
  const [open, setOpen] = createControllable<string[]>({
    value: () => options.expanded?.(),
    defaultValue: options.defaultExpanded ?? [],
    onChange: (next) => options.onExpandedChange?.(next),
  });
  const expanded = (value: string) => open().includes(value);
  const select = (value: string) => setSelected(value);
  const setExpanded = (value: string, next: boolean) => {
    const current = untrack(open);
    if (next !== current.includes(value)) setOpen(next ? [...current, value] : current.filter((v) => v !== value));
  };

  // One item is always reachable by Tab: the focused or selected one if it shows, else the first.
  let root: Element | undefined;
  const [focused, setFocused] = signal<string | undefined>(undefined);
  const [stop, setStop] = signal<string | undefined>(undefined);
  const [items, setItems] = signal(0);
  const findStop = () => {
    if (!root) return;
    const keys = itemsIn(root).map((item) => item.dataset.value);
    const wanted = untrack(focused) ?? untrack(selected);
    setStop(wanted !== undefined && keys.includes(wanted) ? wanted : keys[0]);
  };
  effect(() => {
    focused();
    selected();
    open();
    items();
    queueMicrotask(findStop);
  });
  const typeahead = createTypeahead();
  const labelOf = (item: HTMLElement) => item.querySelector<HTMLElement>('[data-tree-label]') ?? item;
  return {
    selected,
    select,
    expandedValues: open,
    expanded,
    setExpanded,
    getRootProps() {
      return {
        role: 'tree' as const,
        ref: (el: HTMLElement | undefined) => {
          root = el;
          findStop();
        },
        onKeyDown(event: KeyboardEvent) {
          if (event.altKey || event.ctrlKey || event.metaKey) return;
          const item = (event.target as Element).closest<HTMLElement>('[role="treeitem"]');
          if (!item) return;
          const items = itemsIn(event.currentTarget as Element);
          const at = items.indexOf(item);
          const key = item.dataset.value as string;
          const isOpen = item.getAttribute('aria-expanded');
          const rtl = getComputedStyle(item).direction === 'rtl';
          const [into, out] = rtl ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
          let next: HTMLElement | undefined;
          if (event.key === 'ArrowDown') next = items[at + 1];
          else if (event.key === 'ArrowUp') next = items[at - 1];
          else if (event.key === 'Home') next = items[0];
          else if (event.key === 'End') next = items[items.length - 1];
          else if (event.key === into) {
            if (isOpen === 'false') setExpanded(key, true);
            else if (isOpen === 'true') next = items[at + 1];
          } else if (event.key === out) {
            if (isOpen === 'true') setExpanded(key, false);
            else next = item.parentElement?.closest<HTMLElement>('[role="treeitem"]') ?? undefined;
          } else if (event.key === 'Enter' || event.key === ' ') select(key);
          else {
            next =
              typeahead(items.map(labelOf), event.key, labelOf(item))?.closest<HTMLElement>('[role="treeitem"]') ??
              undefined;
            if (!next) return;
          }
          event.preventDefault();
          next?.focus();
        },
      };
    },
    /** One node. `level` counts from 1, and `branch` says whether it has nodes inside. */
    getItemProps(item: TreeItemOptions, level = 1, branch: () => boolean = () => false) {
      return {
        role: 'treeitem' as const,
        get 'data-value'() {
          return item.value;
        },
        get 'aria-label'() {
          return item.label;
        },
        'aria-level': level,
        get 'aria-expanded'() {
          return branch() ? (expanded(item.value) ? ('true' as const) : ('false' as const)) : undefined;
        },
        get 'aria-selected'() {
          return selected() === item.value ? ('true' as const) : ('false' as const);
        },
        get tabindex() {
          return stop() === item.value ? 0 : -1;
        },
        ref: whileThere(() => {
          setItems((n) => n + 1);
          return () => setItems((n) => n - 1);
        }),
        onFocus: () => setFocused(item.value),
        onClick: (event: Event) => {
          if ((event.target as Element).closest('[role="treeitem"]') !== event.currentTarget) return;
          select(item.value);
          if (branch()) setExpanded(item.value, !untrack(() => expanded(item.value)));
          (event.currentTarget as HTMLElement).focus();
        },
      };
    },
  };
}
