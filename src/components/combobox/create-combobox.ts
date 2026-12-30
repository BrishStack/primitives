import { effect, signal, untrack } from '@brishstack/signals';
import { createControllable } from '../../internal/controllable.js';
import { type Direction, portalDir } from '../../internal/direction.js';
import { createFloatingList } from '../../internal/floating-list.js';
import { createIds } from '../../internal/ids.js';
import { enabledOptions } from '../../internal/options.js';
import type { Placement } from '../positioning/index.js';

export interface ComboboxOptions {
  value?: (() => string | undefined) | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  inputValue?: (() => string | undefined) | undefined;
  defaultInputValue?: string | undefined;
  /** The text as it is typed: filter your items with it. */
  onInputValueChange?: ((text: string) => void) | undefined;
  open?: (() => boolean | undefined) | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  disabled?: (() => boolean | undefined) | undefined;
  placement?: Placement | undefined;
  offset?: number | undefined;
  /** The direction of the list when it has no field to take it from. */
  direction?: (() => Direction) | undefined;
}

export interface ComboboxItemOptions {
  value: string;
  disabled?: boolean | undefined;
  /** What the input says once it is chosen, when the item shows more than that. */
  textValue?: string | undefined;
}

export type ComboboxApi = ReturnType<typeof createCombobox>;

/** The name of the field, for its list. A link to the field would give the text typed in it instead. */
function nameOf(input: HTMLElement | undefined) {
  const labels = [...((input as HTMLInputElement | undefined)?.labels ?? [])].map((label) => {
    const copy = label.cloneNode(true) as Element;
    for (const el of copy.querySelectorAll('[aria-hidden="true"]')) el.remove();
    return copy.textContent?.trim();
  });
  return {
    by: input?.getAttribute('aria-labelledby') || undefined,
    text: input?.getAttribute('aria-label') || labels.join(' ') || undefined,
  };
}

/**
 * A text field with a list of suggestions: the typed text, the chosen value, whether the list is open, which option is
 * highlighted, and the props of each part. Read the options lazily: an object with getters stays live.
 */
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
  const type = (next: string) => {
    if (untrack(value) && next !== chosen) setValue('');
    setText(next);
    highlight(undefined);
    setOpen(true);
  };
  const choose = (next: string, label: string) => {
    chosen = label;
    setValue(next);
    setText(label);
    setOpen(false);
  };
  const clear = () => {
    if (untrack(value)) setValue('');
    setText('');
    highlight(undefined);
  };
  // Escape is handled on the input, which has focus.
  const list = createFloatingList({
    open,
    close: () => setOpen(false),
    placement: () => options.placement,
    offset: () => options.offset,
  });
  const [name, setName] = signal<ReturnType<typeof nameOf>>({ by: undefined, text: undefined });
  // Once the field is there, and again at each opening: a label can come after the field, and change.
  effect(() => {
    open();
    setName(nameOf(list.anchor()));
  });

  /** Moves the highlight. */
  const move = (where: 'next' | 'previous' | 'first' | 'last') => {
    const items = enabledOptions(untrack(list.content));
    const at = items.findIndex((item) => item.id === untrack(highlighted));
    const index =
      where === 'first'
        ? 0
        : where === 'last'
          ? items.length - 1
          : where === 'next'
            ? (at + 1) % items.length
            : at <= 0
              ? items.length - 1
              : at - 1;
    const item = items[index];
    highlight(item?.id);
    item?.scrollIntoView?.({ block: 'nearest' });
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
    type,
    choose,
    clear,
    move,
    getInputProps() {
      return {
        role: 'combobox' as const,
        autocomplete: 'off' as const,
        'aria-autocomplete': 'list' as const,
        get 'aria-expanded'() {
          return open() ? ('true' as const) : ('false' as const);
        },
        'aria-controls': ids.content,
        get 'aria-activedescendant'() {
          return open() ? highlighted() : undefined;
        },
        get disabled() {
          return disabled();
        },
        get value() {
          return text();
        },
        ref: (el: HTMLElement | undefined) => list.setAnchor(el),
        onInput: (event: Event) => {
          const el = event.target as HTMLInputElement;
          type(el.value);
          // A parent that owns the text may have refused the change, which some libraries tell a moment later.
          // Not while composing, which this would break.
          if ((event as InputEvent).isComposing) return;
          queueMicrotask(() => {
            const now = untrack(text);
            if (el.value !== now) el.value = now;
          });
        },
        onClick: () => setOpen(true),
        onKeyDown: (event: KeyboardEvent) => {
          if (event.isComposing) return;
          const isOpen = untrack(open);
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            setOpen(true);
            move(event.key === 'ArrowDown' ? 'next' : 'previous');
          } else if (event.key === 'Enter' && isOpen && untrack(highlighted)) {
            event.preventDefault();
            document.getElementById(untrack(highlighted)!)?.click();
          } else if (event.key === 'Escape') {
            event.preventDefault();
            // Closes first; a second Escape clears. It does not reach a dialog around it while open.
            if (isOpen) {
              event.stopPropagation();
              setOpen(false);
            } else clear();
          } else if (event.key === 'Tab') setOpen(false);
        },
      };
    },
    /** The list. `aria-label` is the name of the field; with one of your own, leave `aria-labelledby` out. */
    getContentProps() {
      return {
        id: ids.content,
        role: 'listbox' as const,
        get 'aria-label'() {
          return name().text;
        },
        get 'aria-labelledby'() {
          return name().by;
        },
        get dir() {
          return portalDir(list.anchor(), options.direction);
        },
        get hidden() {
          return !open();
        },
        get 'data-state'() {
          return open() ? 'open' : 'closed';
        },
        get 'data-placement'() {
          return list.position.placement();
        },
        ref: (el: HTMLElement | undefined) => list.setContent(el),
      };
    },
    /** Call once for each option: every one gets an id. */
    getItemProps(item: ComboboxItemOptions) {
      const { option } = createIds('option');
      let element: HTMLElement | undefined;
      return {
        id: option,
        role: 'option' as const,
        get 'aria-selected'() {
          return value() === item.value ? ('true' as const) : ('false' as const);
        },
        get 'aria-disabled'() {
          return item.disabled ? ('true' as const) : undefined;
        },
        get 'data-highlighted'() {
          return highlighted() === option ? '' : undefined;
        },
        ref: (el: HTMLElement | undefined) => {
          element = el;
        },
        // Keeps focus in the input.
        onPointerDown: (event: Event) => event.preventDefault(),
        onPointerMove: () => {
          if (!item.disabled) highlight(option);
        },
        onClick: () => {
          if (!item.disabled) choose(item.value, item.textValue ?? (element?.textContent ?? item.value).trim());
        },
      };
    },
  };
}
