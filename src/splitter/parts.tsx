import { styleText } from '../internal/style.js';
import { createContext, onMount, signal, type Renderable, splitProps, untrack, useContext } from '@brishstack/js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { createIds } from '../internal/ids.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createSplitter, type SplitterApi, type SplitterOptions } from './create-splitter.js';

const SplitterContext = createContext<
  (SplitterApi & { panelId: string; place: () => { ref: (el: Element) => void; first: () => boolean } }) | undefined
>(undefined);

function useSplitter() {
  const api = useContext(SplitterContext);
  if (!api) throw new Error('@brishstack/primitives: a Splitter part must be used inside <Splitter.Root>.');
  return api;
}

export type SplitterRootProps = PartProps<'div'> & Omit<SplitterOptions, 'size'> & { size?: number | undefined };

function Root(props: SplitterRootProps): Renderable {
  const [own, rest] = splitProps(props, [
    'size',
    'defaultSize',
    'onSizeChange',
    'min',
    'max',
    'step',
    'orientation',
    'style',
  ]);
  const api = createSplitter({
    size: () => own.size,
    defaultSize: own.defaultSize,
    onSizeChange: (size) => own.onSizeChange?.(size),
    get min() {
      return own.min;
    },
    get max() {
      return own.max;
    },
    get step() {
      return own.step;
    },
    get orientation() {
      return own.orientation;
    },
  });
  const ids = createIds('panel');
  const [mounted, setMounted] = signal<Element[]>([]);
  let panels = 0;
  // By page order once on the page. Before that, and on the server, by the order they are made in.
  const place = () => {
    const made = panels++;
    let element: Element | undefined;
    onMount(() => {
      setMounted([...untrack(mounted), element as Element]);
      return () => setMounted(untrack(mounted).filter((other) => other !== element));
    });
    return {
      ref: (el: Element) => {
        element = el;
      },
      first: () => {
        // Read before the test below, so the style that asks also hears when the panels change.
        const panels = mounted();
        if (!element || !panels.includes(element)) return made === 0;
        const at = element;
        return panels.every(
          (other) => other === at || at.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING,
        );
      },
    };
  };
  return (
    <SplitterContext.Provider value={{ ...api, panelId: ids.panel, place }}>
      <Polymorphic
        tag="div"
        {...rest}
        data-orientation={api.orientation()}
        style={`display:flex;flex-direction:${api.orientation() === 'vertical' ? 'column' : 'row'};${styleText(own.style)}`}
      />
    </SplitterContext.Provider>
  );
}

/** Whether the user can scroll `el`. A hair more than fits is only rounding. */
function scrolls(el: Element): boolean {
  const { overflowX, overflowY } = getComputedStyle(el);
  const more = (overflow: string, all: number, seen: number) =>
    /auto|scroll/.test(overflow) && seen > 0 && all > seen + 1;
  return more(overflowX, el.scrollWidth, el.clientWidth) || more(overflowY, el.scrollHeight, el.clientHeight);
}

/** The first panel takes its share; the second takes the rest. While one scrolls, Tab stops at it. */
function Panel(props: PartProps<'div'>): Renderable {
  const api = useSplitter();
  const { ref, first } = api.place();
  const [own, rest] = splitProps(props, ['style', 'ref']);
  const [stop, setStop] = signal(false);
  let panel: Element | undefined;
  // shortcut: a larger font on words straight in a panel, or a part deeper than its children that sticks
  // out, is noticed at the next change of size or content. Observe more once that is missed.
  onMount(() => {
    if (!panel || typeof ResizeObserver === 'undefined') return;
    const el = panel;
    const sizes = new ResizeObserver(() => setStop(scrolls(el)));
    const watch = () => {
      sizes.disconnect();
      for (const each of [el, ...el.children]) sizes.observe(each);
    };
    const content = new MutationObserver(watch);
    content.observe(el, { childList: true, characterData: true, subtree: true });
    watch();
    return () => {
      sizes.disconnect();
      content.disconnect();
    };
  });
  return (
    <Polymorphic
      tag="div"
      tabindex={stop() ? 0 : undefined}
      id={first() ? api.panelId : undefined}
      {...rest}
      ref={mergeRefs<HTMLElement>(own.ref as never, ref, (el: HTMLElement) => {
        panel = el;
      })}
      style={`${first() ? `flex:0 0 ${api.size()}%` : 'flex:1 1 0'};overflow:auto;min-width:0;min-height:0;${styleText(own.style)}`}
    />
  );
}

/** The divider. Name it with `aria-label`. */
function Handle(props: PartProps<'div'>): Renderable {
  const api = useSplitter();
  const [own, rest] = splitProps(props, [
    'onKeyDown',
    'onPointerDown',
    'onPointerMove',
    'onPointerUp',
    'onPointerCancel',
    'onLostPointerCapture',
  ]);
  let dragging = false;
  const release = () => {
    dragging = false;
  };
  const vertical = () => api.orientation() === 'vertical';
  const onKeyDown = (event: KeyboardEvent) => {
    const rtl = !vertical() && getComputedStyle(event.currentTarget as Element).direction === 'rtl';
    const [back, forth] = vertical()
      ? ['ArrowUp', 'ArrowDown']
      : rtl
        ? ['ArrowRight', 'ArrowLeft']
        : ['ArrowLeft', 'ArrowRight'];
    if (event.key === back) api.step(-1);
    else if (event.key === forth) api.step(1);
    else if (event.key === 'Home') api.setSize(untrack(api.min));
    else if (event.key === 'End') api.setSize(untrack(api.max));
    else if (event.key === 'Enter') api.toggle();
    else return;
    event.preventDefault();
  };
  return (
    <Polymorphic
      tag="div"
      role="separator"
      tabindex={0}
      // The line's own direction is across the layout's.
      aria-orientation={vertical() ? 'horizontal' : 'vertical'}
      aria-controls={api.panelId}
      aria-valuenow={Math.round(api.size())}
      aria-valuemin={api.min()}
      aria-valuemax={api.max()}
      {...rest}
      onKeyDown={composeHandlers(own.onKeyDown as ((event: KeyboardEvent) => void) | undefined, onKeyDown)}
      onPointerDown={composeHandlers(
        own.onPointerDown as ((event: PointerEvent) => void) | undefined,
        (event: PointerEvent) => {
          if (event.button !== 0) return;
          dragging = true;
          try {
            (event.currentTarget as Element).setPointerCapture(event.pointerId);
          } catch {
            // A synthetic pointer: moves still arrive on the handle.
          }
          event.preventDefault();
        },
      )}
      onPointerMove={composeHandlers(
        own.onPointerMove as ((event: PointerEvent) => void) | undefined,
        (event: PointerEvent) => {
          const box = (event.currentTarget as Element).parentElement;
          if (!dragging || !box) return;
          const rect = box.getBoundingClientRect();
          const rtl = getComputedStyle(box).direction === 'rtl';
          const share = vertical()
            ? (event.clientY - rect.top) / rect.height
            : rtl
              ? (rect.right - event.clientX) / rect.width
              : (event.clientX - rect.left) / rect.width;
          api.setSize(share * 100);
        },
      )}
      onPointerUp={composeHandlers(own.onPointerUp as ((event: PointerEvent) => void) | undefined, release)}
      onPointerCancel={composeHandlers(own.onPointerCancel as ((event: PointerEvent) => void) | undefined, release)}
      onLostPointerCapture={composeHandlers(
        own.onLostPointerCapture as ((event: PointerEvent) => void) | undefined,
        release,
      )}
    />
  );
}

/** Resizable panels. */
export const Splitter = { Root, Panel, Handle };
