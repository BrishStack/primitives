import { signal } from '@brishstack/js';
import { createControllable } from '../internal/controllable.js';
import { createIds } from '../internal/ids.js';

export interface SelectOptions {
  value?: (() => string | undefined) | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  open?: (() => boolean | undefined) | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  disabled?: (() => boolean | undefined) | undefined;
}

export type SelectApi = ReturnType<typeof createSelect>;

/** The chosen value of a select, its text, and whether the list is open. */
export function createSelect(options: SelectOptions = {}) {
  const [value, setValue] = createControllable<string | undefined>({
    value: () => options.value?.(),
    defaultValue: options.defaultValue,
    onChange: (next) => next !== undefined && options.onValueChange?.(next),
  });
  const [open, setOpenState] = createControllable({
    value: () => options.open?.(),
    defaultValue: options.defaultOpen ?? false,
    onChange: (next) => options.onOpenChange?.(next),
  });
  const ids = createIds('trigger', 'content');
  const [labels, setLabels] = signal<Record<string, string>>({});
  const disabled = () => Boolean(options.disabled?.());
  return {
    ids,
    value,
    open,
    disabled,
    setOpen(next: boolean) {
      if (!disabled() || !next) setOpenState(next);
    },
    choose(next: string) {
      setValue(next);
      setOpenState(false);
    },
    /** The text of the chosen option. */
    label: () => {
      const current = value();
      return current === undefined ? undefined : (labels()[current] ?? current);
    },
    setLabel: (key: string, label: string) => setLabels((all) => ({ ...all, [key]: label })),
  };
}
