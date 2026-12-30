import { signal, untrack } from '@brishstack/signals';
import { createControllable } from '../../internal/controllable.js';
import { type Direction, portalDir } from '../../internal/direction.js';
import { createFloatingList } from '../../internal/floating-list.js';
import { createIds } from '../../internal/ids.js';
import { enabledOptions } from '../../internal/options.js';
import { createTypeahead } from '../../internal/typeahead.js';
import { whenVisible } from '../../internal/when-visible.js';
import { whileThere } from '../../internal/while-there.js';
import type { Placement } from '../positioning/index.js';

export interface SelectOptions {
  value?: (() => string | undefined) | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  open?: (() => boolean | undefined) | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  disabled?: (() => boolean | undefined) | undefined;
  required?: (() => boolean | undefined) | undefined;
  placement?: Placement | undefined;
  offset?: number | undefined;
  /** The direction of the list when it has no trigger to take it from. */
  direction?: (() => Direction) | undefined;
}

export type SelectApi = ReturnType<typeof createSelect>;

export interface SelectItemOptions {
  value: string;
  disabled?: boolean | undefined;
}

/**
 * A button that opens a list to choose one value from: the value and its text, whether the list is open, and the props
 * of each part. Read the options lazily: an object with getters stays live.
 */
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
  const setOpen = (next: boolean) => {
    if (!disabled() || !next) setOpenState(next);
  };
  const setLabel = (key: string, label: string) => setLabels((all) => ({ ...all, [key]: label }));
  const typeahead = createTypeahead();
  const list = createFloatingList({
    open,
    close: () => setOpen(false),
    onEscape: (event) => {
      event.preventDefault();
      setOpen(false);
      untrack(list.anchor)?.focus();
    },
    placement: () => options.placement,
    offset: () => options.offset,
    sizeToAnchor: false,
  });
  const trigger = () => untrack(list.anchor);

  const choose = (next: string) => {
    setValue(next);
    setOpenState(false);
    trigger()?.focus();
  };
  const isChosen = (item: Element) => item.getAttribute('aria-selected') === 'true';
  /** Focuses the chosen option, or the first, once the list is shown. */
  const focusChosen = () => {
    const content = untrack(list.content);
    whenVisible(content, () => {
      const items = enabledOptions(content);
      (items.find(isChosen) ?? items[0])?.focus();
    });
  };
  const state = () => (open() ? 'open' : 'closed');

  return {
    ids,
    value,
    open,
    disabled,
    setOpen,
    choose,
    /** The text of the chosen option. */
    label: () => {
      const current = value();
      return current === undefined ? undefined : (labels()[current] ?? current);
    },
    setLabel,
    getTriggerProps() {
      return {
        id: ids.trigger,
        role: 'combobox' as const,
        'aria-haspopup': 'listbox' as const,
        get 'aria-expanded'() {
          return open() ? ('true' as const) : ('false' as const);
        },
        'aria-controls': ids.content,
        get 'aria-required'() {
          return options.required?.() ? ('true' as const) : undefined;
        },
        get disabled() {
          return disabled();
        },
        get 'data-state'() {
          return state();
        },
        get 'data-placeholder'() {
          return value() === undefined ? '' : undefined;
        },
        ref: (el: HTMLElement | undefined) => list.setAnchor(el),
        onClick: () => {
          const next = !untrack(open);
          setOpen(next);
          if (next) focusChosen();
        },
        onKeyDown: (event: KeyboardEvent) => {
          if (untrack(disabled) || event.altKey || event.ctrlKey || event.metaKey) return;
          if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
            event.preventDefault();
            setOpen(true);
            focusChosen();
          } else if (event.key.length === 1) {
            // Typing on the closed select chooses, as a native select does.
            const items = enabledOptions(untrack(list.content));
            typeahead(items, event.key, items.find(isChosen))?.click();
          }
        },
      };
    },
    /** The list. Keep it in the page while closed, so that the trigger can show the chosen option's text. */
    getContentProps() {
      return {
        id: ids.content,
        role: 'listbox' as const,
        get dir() {
          return portalDir(list.anchor(), options.direction);
        },
        get 'aria-labelledby'() {
          return list.anchor()?.id || ids.trigger;
        },
        get hidden() {
          return !open();
        },
        get 'data-state'() {
          return state();
        },
        get 'data-placement'() {
          return list.position.placement();
        },
        ref: (el: HTMLElement | undefined) => list.setContent(el),
        onKeyDown: (event: KeyboardEvent) => {
          if (event.altKey || event.ctrlKey || event.metaKey) return;
          const items = enabledOptions(event.currentTarget as Element);
          const current = event.target as HTMLElement;
          const at = items.indexOf(current);
          let next: HTMLElement | undefined;
          if (event.key === 'Tab') {
            // The list is at the end of the page: the browser moves on from the trigger instead.
            trigger()?.focus();
            setOpen(false);
            return;
          }
          if (event.key === 'ArrowDown') next = items[Math.min(at + 1, items.length - 1)];
          else if (event.key === 'ArrowUp') next = items[Math.max(at - 1, 0)];
          else if (event.key === 'Home') next = items[0];
          else if (event.key === 'End') next = items[items.length - 1];
          else if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            current.click();
            return;
          } else next = typeahead(items, event.key, current);
          if (!next) return;
          event.preventDefault();
          next.focus();
        },
      };
    },
    /** Call once for each option. */
    getItemProps(item: SelectItemOptions) {
      const chosen = () => value() === item.value;
      return {
        role: 'option' as const,
        tabindex: -1,
        get 'aria-selected'() {
          return chosen() ? ('true' as const) : ('false' as const);
        },
        get 'aria-disabled'() {
          return item.disabled ? ('true' as const) : undefined;
        },
        get 'data-state'() {
          return chosen() ? 'checked' : 'unchecked';
        },
        ref: whileThere((node) => {
          const read = () => setLabel(item.value, (node.textContent ?? '').trim());
          read();
          const observer = new MutationObserver(read);
          observer.observe(node, { childList: true, characterData: true, subtree: true });
          return () => observer.disconnect();
        }),
        onClick: () => {
          if (!item.disabled) choose(item.value);
        },
      };
    },
  };
}
