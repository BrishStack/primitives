import { signal, untrack } from '@brishstack/signals';
import { createControllable } from '../../internal/controllable.js';
import { createIds } from '../../internal/ids.js';
import { whileThere } from '../../internal/while-there.js';

export interface SplitterOptions {
  /** The first panel's share, in percent. */
  size?: (() => number | undefined) | undefined;
  defaultSize?: number | undefined;
  onSizeChange?: ((size: number) => void) | undefined;
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
  /** `'horizontal'` (default) puts the panels side by side. */
  orientation?: 'horizontal' | 'vertical' | undefined;
}

export type SplitterApi = ReturnType<typeof createSplitter>;

/** Whether the user can scroll `el`. A hair more than fits is only rounding. */
function scrolls(el: Element): boolean {
  const { overflowX, overflowY } = getComputedStyle(el);
  const more = (overflow: string, all: number, seen: number) =>
    /auto|scroll/.test(overflow) && seen > 0 && all > seen + 1;
  return more(overflowX, el.scrollWidth, el.clientWidth) || more(overflowY, el.scrollHeight, el.clientHeight);
}

/** Two panels and a handle that shares the space between them. */
export function createSplitter(options: SplitterOptions = {}) {
  const min = () => options.min ?? 0;
  const max = () => options.max ?? 100;
  const clamp = (n: number) => Math.min(Math.max(n, min()), max());
  const [size, setRaw] = createControllable({
    value: () => options.size?.(),
    defaultValue: clamp(options.defaultSize ?? 50),
    onChange: (next) => options.onSizeChange?.(next),
  });
  const setSize = (next: number) => setRaw(clamp(next));
  const step = (direction: 1 | -1) => setSize(untrack(size) + direction * (options.step ?? 1));
  let restore: number | undefined;
  /** Collapses the first panel to its minimum, or puts it back. */
  const toggle = () => {
    const current = untrack(size);
    if (current > min()) {
      restore = current;
      setSize(min());
    } else setSize(restore ?? max());
  };
  const orientation = () => options.orientation ?? 'horizontal';
  const vertical = () => orientation() === 'vertical';

  const ids = createIds('panel');
  const [mounted, setMounted] = signal<Element[]>([]);
  let made = 0;
  return {
    size,
    min,
    max,
    setSize,
    step,
    toggle,
    orientation,
    getRootProps() {
      return {
        get 'data-orientation'() {
          return orientation();
        },
        get style() {
          return `display:flex;flex-direction:${vertical() ? 'column' : 'row'};`;
        },
      };
    },
    /** Call once for each panel. The first on the page takes its share; the second takes the rest. */
    getPanelProps() {
      // By page order once on the page. Before that, and on the server, by the order they are made in.
      const order = made++;
      let element: Element | undefined;
      const first = () => {
        // Read before the test below, so the style that asks also hears when the panels change.
        const panels = mounted();
        const at = element;
        if (!at || !panels.includes(at)) return order === 0;
        return panels.every(
          (other) => other === at || at.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING,
        );
      };
      const [stop, setStop] = signal(false);
      return {
        // While it scrolls, Tab stops at it.
        get tabindex() {
          return stop() ? 0 : undefined;
        },
        get id() {
          return first() ? ids.panel : undefined;
        },
        get style() {
          return `${first() ? `flex:0 0 ${size()}%` : 'flex:1 1 0'};overflow:auto;min-width:0;min-height:0;`;
        },
        // shortcut: a larger font on words straight in a panel, or a part deeper than its children that sticks
        // out, is noticed at the next change of size or content. Observe more once that is missed.
        ref: whileThere((el) => {
          element = el;
          setMounted([...untrack(mounted), el]);
          const undo = [
            () => {
              element = undefined;
              setMounted(untrack(mounted).filter((other) => other !== el));
            },
          ];
          if (typeof ResizeObserver !== 'undefined') {
            const sizes = new ResizeObserver(() => setStop(scrolls(el)));
            const watch = () => {
              sizes.disconnect();
              for (const each of [el, ...el.children]) sizes.observe(each);
            };
            const content = new MutationObserver(watch);
            content.observe(el, { childList: true, characterData: true, subtree: true });
            watch();
            undo.push(
              () => sizes.disconnect(),
              () => content.disconnect(),
            );
          }
          return () => {
            for (const fn of undo) fn();
          };
        }),
      };
    },
    /** The divider. */
    getHandleProps() {
      let dragging = false;
      const release = () => {
        dragging = false;
      };
      return {
        role: 'separator' as const,
        tabindex: 0,
        // The line's own direction is across the layout's.
        get 'aria-orientation'() {
          return vertical() ? ('horizontal' as const) : ('vertical' as const);
        },
        'aria-controls': ids.panel,
        get 'aria-valuenow'() {
          return Math.round(size());
        },
        get 'aria-valuemin'() {
          return min();
        },
        get 'aria-valuemax'() {
          return max();
        },
        onKeyDown(event: KeyboardEvent) {
          const rtl = !vertical() && getComputedStyle(event.currentTarget as Element).direction === 'rtl';
          const [back, forth] = vertical()
            ? ['ArrowUp', 'ArrowDown']
            : rtl
              ? ['ArrowRight', 'ArrowLeft']
              : ['ArrowLeft', 'ArrowRight'];
          if (event.key === back) step(-1);
          else if (event.key === forth) step(1);
          else if (event.key === 'Home') setSize(untrack(min));
          else if (event.key === 'End') setSize(untrack(max));
          else if (event.key === 'Enter') toggle();
          else return;
          event.preventDefault();
        },
        onPointerDown(event: PointerEvent) {
          if (event.button !== 0) return;
          dragging = true;
          try {
            (event.currentTarget as Element).setPointerCapture(event.pointerId);
          } catch {
            // A synthetic pointer: moves still arrive on the handle.
          }
          event.preventDefault();
        },
        onPointerMove(event: PointerEvent) {
          const box = (event.currentTarget as Element).parentElement;
          if (!dragging || !box) return;
          const rect = box.getBoundingClientRect();
          const rtl = getComputedStyle(box).direction === 'rtl';
          const share = vertical()
            ? (event.clientY - rect.top) / rect.height
            : rtl
              ? (rect.right - event.clientX) / rect.width
              : (event.clientX - rect.left) / rect.width;
          setSize(share * 100);
        },
        onPointerUp: release,
        onPointerCancel: release,
        onLostPointerCapture: release,
      };
    },
  };
}
