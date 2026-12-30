import { createTabStop } from '../internal/tab-stop.js';
import { signal } from '@brishstack/signals';
import { COLLECTION, ITEM, onRovingKey } from '../internal/roving.js';

export interface ToolbarOptions {
  /** Default `'horizontal'`. */
  orientation?: 'horizontal' | 'vertical' | undefined;
  loop?: boolean | undefined;
}

export type ToolbarApi = ReturnType<typeof createToolbar>;

/** A row of controls with one tab stop, walked with the arrows. */
export function createToolbar(options: ToolbarOptions = {}) {
  const [focused, setFocused] = signal<string | undefined>(undefined);
  const tabs = createTabStop();
  let next = 0;
  const orientation = () => options.orientation ?? 'horizontal';
  return {
    getRootProps() {
      return {
        role: 'toolbar' as const,
        [COLLECTION]: '',
        get 'aria-orientation'() {
          return orientation();
        },
      };
    },
    /** Call once for each control, in order. `register` it while it is mounted. */
    createItem(disabled?: () => boolean) {
      const id = String(next++);
      return {
        register: (element?: Element) => tabs.register(id, disabled, element),
        props: {
          [ITEM]: '',
          get tabindex() {
            return tabs.stop(focused()) === id ? 0 : -1;
          },
          onFocus: () => setFocused(id),
          onKeyDown: (event: KeyboardEvent) => {
            onRovingKey(event, { orientation: orientation(), loop: options.loop });
          },
        },
      };
    },
  };
}
