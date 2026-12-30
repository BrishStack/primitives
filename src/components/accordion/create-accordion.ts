import { untrack } from '@brishstack/signals';
import { createCollapsible } from '../collapsible/create-collapsible.js';
import { createControllable } from '../../internal/controllable.js';
import { COLLECTION, ITEM, onRovingKey } from '../../internal/roving.js';
import { withData } from '../../internal/with-data.js';

export interface AccordionOptions {
  /** `'single'` keeps at most one item open. Default. */
  type?: 'single' | 'multiple' | undefined;
  /** The open item (`single`) or items (`multiple`) when the parent owns them. `''` is none. */
  value?: (() => string | string[] | undefined) | undefined;
  defaultValue?: string | string[] | undefined;
  onValueChange?: ((value: never) => void) | undefined;
  /** For `single`: whether the open item can be closed. */
  collapsible?: boolean | undefined;
  disabled?: boolean | undefined;
}

export interface AccordionItemOptions {
  value: string;
  disabled?: boolean | undefined;
}

export type AccordionApi = ReturnType<typeof createAccordion>;

const list = (value: string | string[] | undefined): string[] | undefined =>
  value === undefined ? undefined : Array.isArray(value) ? value : value === '' ? [] : [value];

/** Which sections of a set are open. */
export function createAccordion(options: AccordionOptions = {}) {
  const multiple = () => options.type === 'multiple';
  const [items, setItems] = createControllable<string[]>({
    value: () => list(options.value?.()),
    defaultValue: list(options.defaultValue) ?? [],
    onChange: (next) => options.onValueChange?.((multiple() ? next : (next[0] ?? '')) as never),
  });
  const isOpen = (value: string) => items().includes(value);
  const locked = (value: string) => !multiple() && !options.collapsible && isOpen(value);
  const setOpen = (value: string, open: boolean) => {
    const current = untrack(items);
    if (open) setItems(multiple() ? [...current.filter((v) => v !== value), value] : [value]);
    else if (multiple() || options.collapsible) setItems(current.filter((v) => v !== value));
  };
  return {
    isOpen,
    /** An open item that cannot be closed: a `single`, not `collapsible`, accordion. */
    locked,
    setOpen,
    disabled: () => options.disabled,
    getRootProps() {
      return { [COLLECTION]: '' };
    },
    /** One section: the props of its element, its trigger and its content. */
    createItem(item: AccordionItemOptions) {
      const section = createCollapsible({
        open: () => isOpen(item.value),
        onOpenChange: (open) => setOpen(item.value, open),
        get disabled() {
          return item.disabled || options.disabled;
        },
      });
      return {
        ...section,
        getTriggerProps() {
          return withData(section.getTriggerProps(), {
            [ITEM]: '',
            get 'aria-disabled'() {
              return locked(item.value) ? ('true' as const) : undefined;
            },
            onKeyDown: (event: KeyboardEvent) => {
              onRovingKey(event, { orientation: 'vertical' });
            },
          });
        },
        getContentProps() {
          return withData(section.getContentProps(), {
            role: 'region' as const,
            'aria-labelledby': section.ids.trigger,
          });
        },
      };
    },
  };
}
