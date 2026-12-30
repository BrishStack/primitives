import { effect, signal, untrack } from '@brishstack/signals';
import { createControllable } from '../../internal/controllable.js';
import { createIds } from '../../internal/ids.js';
import { withData } from '../../internal/with-data.js';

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
  // Measured on each change of state, while the content is there at its full height.
  const [content, setContent] = signal<HTMLElement | undefined>(undefined);
  effect(() => {
    open();
    const node = content();
    if (node) node.style.setProperty('--bs-collapsible-content-height', `${node.scrollHeight}px`);
  });
  return {
    open,
    setOpen: (value: boolean) => setOpen(value),
    ids,
    getRootProps() {
      return data;
    },
    getTriggerProps() {
      return withData(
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
        data,
      );
    },
    getContentProps() {
      return withData({ id: ids.content, ref: (el: HTMLElement | undefined) => setContent(el) }, data);
    },
  };
}
