import { effect, onCleanup, signal, untrack } from '@brishstack/signals';
import { createPosition, type Placement } from '../components/positioning/index.js';
import { registerLayer } from './layers.js';
import { toFront } from './to-front.js';

/**
 * A list in the page's body that opens under a trigger or a field: its place, a press outside, and the front of the page.
 * It stays in the page while closed, `hidden`.
 */
export function createFloatingList(options: {
  open: () => boolean;
  close: () => void;
  onEscape?: ((event: KeyboardEvent) => void) | undefined;
  placement: () => Placement | undefined;
  offset: () => number | undefined;
  sizeToAnchor?: boolean | undefined;
}) {
  const [anchor, setAnchor] = signal<HTMLElement | undefined>(undefined);
  const [content, setContent] = signal<HTMLElement | undefined>(undefined);
  const { open } = options;
  const position = createPosition({
    anchor,
    floating: content,
    open,
    placement: () => options.placement() ?? 'bottom-start',
    get offset() {
      return options.offset();
    },
    sizeToAnchor: options.sizeToAnchor,
  });
  effect(() => {
    const node = content();
    if (!open() || !node) return;
    onCleanup(
      registerLayer({
        node: () => node,
        trigger: anchor,
        dismissOnFocusOutside: true,
        onEscape: options.onEscape,
        onOutsidePress: options.close,
      }),
    );
  });
  effect(() => {
    const node = content();
    if (node) Object.assign(node.style, position.styles());
  });
  effect(() => {
    const node = content();
    if (node && open()) untrack(() => toFront(node));
  });
  return { anchor, setAnchor, content, setContent, position };
}
