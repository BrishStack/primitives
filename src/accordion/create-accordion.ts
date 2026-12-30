import { untrack } from '@brishstack/signals';
import { createControllable } from '../internal/controllable.js';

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
  return {
    isOpen: (value: string) => items().includes(value),
    /** An open item that cannot be closed: a `single`, not `collapsible`, accordion. */
    locked: (value: string) => !multiple() && !options.collapsible && items().includes(value),
    setOpen(value: string, open: boolean) {
      const current = untrack(items);
      if (open) setItems(multiple() ? [...current.filter((v) => v !== value), value] : [value]);
      else if (multiple() || options.collapsible) setItems(current.filter((v) => v !== value));
    },
    disabled: () => options.disabled,
  };
}
