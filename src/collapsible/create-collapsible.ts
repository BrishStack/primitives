import { untrack } from '@brishstack/js';
import { createControllable } from '../internal/controllable.js';
import { createIds } from '../internal/ids.js';

export interface CollapsibleOptions {
  open?: (() => boolean | undefined) | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  disabled?: boolean | undefined;
}

export type CollapsibleApi = ReturnType<typeof createCollapsible>;

/** A section that shows and hides. */
export function createCollapsible(options: CollapsibleOptions = {}) {
  const [open, setOpen] = createControllable({
    value: () => options.open?.(),
    defaultValue: options.defaultOpen ?? false,
    onChange: (value) => options.onOpenChange?.(value),
  });
  const ids = createIds('trigger', 'content');
  const data = {
    get 'data-state'() {
      return open() ? 'open' : 'closed';
    },
    get 'data-disabled'() {
      return options.disabled ? '' : undefined;
    },
  };
  return {
    open,
    setOpen: (value: boolean) => setOpen(value),
    ids,
    getRootProps() {
      return data;
    },
    getTriggerProps() {
      return Object.defineProperties(
        {
          id: ids.trigger,
          get 'aria-expanded'() {
            return open() ? ('true' as const) : ('false' as const);
          },
          'aria-controls': ids.content,
          get disabled() {
            return options.disabled;
          },
          onClick: () => setOpen(!untrack(open)),
        },
        Object.getOwnPropertyDescriptors(data),
      );
    },
    getContentProps() {
      return Object.defineProperties({ id: ids.content }, Object.getOwnPropertyDescriptors(data));
    },
  };
}
