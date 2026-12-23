import { signal } from '@brishstack/js';
import { COLLECTION, ITEM, onRovingKey } from '../internal/roving.js';

export interface ToolbarOptions {
  /** Default `'horizontal'`. */
  orientation?: 'horizontal' | 'vertical' | undefined;
  loop?: boolean | undefined;
}

export type ToolbarApi = ReturnType<typeof createToolbar>;

/** A row of controls with one tab stop, walked with the arrows. */
export function createToolbar(options: ToolbarOptions = {}) {
  const [focused, setFocused] = signal<number | undefined>(undefined);
  const [items, setItems] = signal<number[]>([]);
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
      const id = next++;
      const stop = () => focused() ?? items()[0];
      return {
        register() {
          if (!disabled?.()) setItems((all) => [...all, id]);
          return () => setItems((all) => all.filter((i) => i !== id));
        },
        props: {
          [ITEM]: '',
          get tabindex() {
            return stop() === id ? 0 : -1;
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
