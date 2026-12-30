import { untrack } from '@brishstack/signals';
import { createControllable } from '../internal/controllable.js';

export interface TreeViewOptions {
  value?: (() => string | undefined) | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  expanded?: (() => string[] | undefined) | undefined;
  defaultExpanded?: string[] | undefined;
  onExpandedChange?: ((expanded: string[]) => void) | undefined;
}

export type TreeViewApi = ReturnType<typeof createTreeView>;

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
  return {
    selected,
    select: (value: string) => setSelected(value),
    expandedValues: open,
    expanded: (value: string) => open().includes(value),
    setExpanded(value: string, next: boolean) {
      const current = untrack(open);
      if (next !== current.includes(value)) setOpen(next ? [...current, value] : current.filter((v) => v !== value));
    },
  };
}
