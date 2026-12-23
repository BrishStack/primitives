import { signal, untrack } from '@brishstack/js';
import { createControllable } from '../internal/controllable.js';
import { createIds } from '../internal/ids.js';

export interface ComboboxOptions {
  value?: (() => string | undefined) | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  inputValue?: (() => string | undefined) | undefined;
  defaultInputValue?: string | undefined;
  onInputValueChange?: ((text: string) => void) | undefined;
  open?: (() => boolean | undefined) | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  disabled?: (() => boolean | undefined) | undefined;
}

export type ComboboxApi = ReturnType<typeof createCombobox>;

/** The typed text, the chosen value, whether the list is open and which option is highlighted. */
export function createCombobox(options: ComboboxOptions = {}) {
  const [value, setValue] = createControllable<string | undefined>({
    value: () => options.value?.(),
    defaultValue: options.defaultValue,
    onChange: (next) => next !== undefined && options.onValueChange?.(next),
  });
  const [text, setText] = createControllable({
    value: () => options.inputValue?.(),
    defaultValue: options.defaultInputValue ?? '',
    onChange: (next) => options.onInputValueChange?.(next),
  });
  const [open, setOpenState] = createControllable({
    value: () => options.open?.(),
    defaultValue: false,
    onChange: (next) => options.onOpenChange?.(next),
  });
  const ids = createIds('content');
  const [highlighted, highlight] = signal<string | undefined>(undefined);
  const disabled = () => Boolean(options.disabled?.());
  // The text the value was chosen with: once it is edited away, there is no choice any more.
  let chosen: string | undefined;
  const setOpen = (next: boolean) => {
    if (next && disabled()) return;
    setOpenState(next);
    if (!next) highlight(undefined);
  };
  return {
    ids,
    value,
    text,
    open,
    disabled,
    highlighted,
    highlight,
    setOpen,
    type(next: string) {
      if (untrack(value) && next !== chosen) setValue('');
      setText(next);
      highlight(undefined);
      setOpen(true);
    },
    choose(next: string, label: string) {
      chosen = label;
      setValue(next);
      setText(label);
      setOpen(false);
    },
    clear() {
      if (untrack(value)) setValue('');
      setText('');
      highlight(undefined);
    },
  };
}
