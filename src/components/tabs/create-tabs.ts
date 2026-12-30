import { createUniqueId, untrack } from '@brishstack/signals';
import { createControllable } from '../../internal/controllable.js';
import { COLLECTION, ITEM, onRovingKey } from '../../internal/roving.js';
import { createTabStop } from '../../internal/tab-stop.js';
import { whileThere } from '../../internal/while-there.js';

export interface TabsOptions {
  /** The selected tab when the parent owns it. */
  value?: (() => string | undefined) | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  /** Default `'horizontal'`. */
  orientation?: 'horizontal' | 'vertical' | undefined;
  /** `'automatic'` (default) selects a tab as focus reaches it; `'manual'` needs Enter or Space. */
  activationMode?: 'automatic' | 'manual' | undefined;
}

export type TabsApi = ReturnType<typeof createTabs>;

/** A set of panels, one shown at a time. */
export function createTabs(options: TabsOptions = {}) {
  const [value, setValue] = createControllable<string | undefined>({
    value: () => options.value?.(),
    defaultValue: options.defaultValue,
    onChange: (next) => next !== undefined && options.onValueChange?.(next),
  });
  const base = createUniqueId();
  const part = (kind: string, tab: string) => `${base}-${kind}-${tab.replace(/\s+/g, '-')}`;
  const orientation = () => options.orientation ?? 'horizontal';
  const selected = (tab: string) => value() === tab;
  const tabs = createTabStop();
  return {
    value,
    select: (tab: string) => setValue(tab),
    /** Call while a tab is in the page, so that one is always reachable by Tab. */
    register: tabs.register,
    selected,
    getRootProps() {
      return {
        get 'data-orientation'() {
          return orientation();
        },
      };
    },
    getListProps() {
      return {
        role: 'tablist' as const,
        get 'aria-orientation'() {
          return orientation();
        },
        get 'data-orientation'() {
          return orientation();
        },
        [COLLECTION]: '',
      };
    },
    getTriggerProps(tab: string, disabled?: () => boolean) {
      return {
        id: part('tab', tab),
        role: 'tab' as const,
        [ITEM]: '',
        get disabled() {
          return disabled?.() || undefined;
        },
        get 'data-disabled'() {
          return disabled?.() ? '' : undefined;
        },
        get 'aria-selected'() {
          return selected(tab) ? ('true' as const) : ('false' as const);
        },
        // Only the selected panel is in the page, so only its tab points at one.
        get 'aria-controls'() {
          return selected(tab) ? part('panel', tab) : undefined;
        },
        // One tab stop: the selected tab, else the first; every tab while nothing is selected.
        get tabindex() {
          return value() === undefined || tabs.stop(value()) === tab ? 0 : -1;
        },
        get 'data-state'() {
          return selected(tab) ? 'active' : 'inactive';
        },
        ref: whileThere((el) => tabs.register(tab, disabled, el)),
        onClick: () => setValue(tab),
        onFocus: () => {
          if (options.activationMode !== 'manual') untrack(() => setValue(tab));
        },
        onKeyDown: (event: KeyboardEvent) => {
          onRovingKey(event, { orientation: orientation() });
        },
      };
    },
    getContentProps(tab: string) {
      return {
        id: part('panel', tab),
        role: 'tabpanel' as const,
        'aria-labelledby': part('tab', tab),
        tabindex: 0,
        'data-state': 'active',
      };
    },
  };
}
