import { effect, signal } from '@brishstack/signals';
import { createDialog, type DialogOptions } from '../dialog/create-dialog.js';
import { withData } from '../../internal/with-data.js';
import { createPosition, type Placement, type VirtualElement } from '../positioning/index.js';

export type PopoverOptions = Omit<DialogOptions, 'role' | 'initialFocus' | 'requireTitle'> & {
  /** Which side of the anchor, and how it lines up. Default `'bottom'`. */
  placement?: Placement | undefined;
  /** The gap to the anchor. Default 0. */
  offset?: number | undefined;
  /** Switch sides when there is no room. Default on. */
  flip?: boolean | undefined;
  /** Stay inside the viewport by this much. `false` is off. Default 0. */
  shift?: number | false | undefined;
  /** Default: the anchor's computed direction. */
  dir?: 'ltr' | 'rtl' | undefined;
  /** The arrow's size, for its place along the edge. Default 10. */
  arrowSize?: number | undefined;
};

export type PopoverApi = ReturnType<typeof createPopover>;

/**
 * A dialog that floats next to what opened it. Not modal by default: focus moves in, and Escape, a
 * press outside or focus leaving closes it. `modal: true` traps focus and hides the page as a Dialog does.
 */
export function createPopover(options: PopoverOptions = {}) {
  const [anchorEl, setAnchorEl] = signal<Element | VirtualElement | undefined>(undefined);
  // Inherited, not copied: the options stay lazily read.
  const dialog = createDialog(
    Object.create(options, {
      modal: { get: () => options.modal ?? false },
      requireTitle: { value: false },
    }) as DialogOptions,
  );
  const position = createPosition({
    anchor: () => anchorEl() ?? dialog.trigger(),
    floating: dialog.content,
    open: dialog.open,
    placement: () => options.placement ?? 'bottom',
    get offset() {
      return options.offset;
    },
    get flip() {
      return options.flip;
    },
    get shift() {
      return options.shift;
    },
    dir: () => {
      if (options.dir) return options.dir;
      const anchor = anchorEl() ?? dialog.trigger();
      return anchor instanceof Element && getComputedStyle(anchor).direction === 'rtl' ? 'rtl' : 'ltr';
    },
    arrow: { size: options.arrowSize ?? 10, padding: 4 },
  });

  effect(() => {
    const node = dialog.content();
    if (node) Object.assign(node.style, position.styles());
  });
  const [arrow, setArrow] = signal<HTMLElement | undefined>(undefined);
  effect(() => {
    const node = arrow();
    if (!node) return;
    const [x, y] = [position.arrowX(), position.arrowY()];
    node.style.position = 'absolute';
    node.style.left = x === undefined ? '' : `${x}px`;
    node.style.top = y === undefined ? '' : `${y}px`;
  });

  return {
    ...dialog,
    position,
    getContentProps() {
      return withData(dialog.getContentProps(), {
        get 'aria-labelledby'() {
          return dialog.trigger()?.id || undefined;
        },
        get 'data-placement'() {
          return position.placement();
        },
        get dir() {
          return dialog.dir();
        },
      });
    },
    getArrowProps() {
      return {
        'aria-hidden': 'true' as const,
        get 'data-placement'() {
          return position.placement();
        },
        ref: (el: HTMLElement | undefined) => setArrow(el),
      };
    },
    registerAnchor(el: Element | VirtualElement | undefined) {
      setAnchorEl(() => el);
    },
    getAnchorProps() {
      return { ref: (el: HTMLElement | undefined) => setAnchorEl(() => el) };
    },
  };
}
