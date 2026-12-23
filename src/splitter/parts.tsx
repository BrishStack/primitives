import { createContext, type Renderable, splitProps, untrack, useContext } from '@brishstack/js';
import { composeHandlers } from '../internal/events.js';
import { createIds } from '../internal/ids.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createSplitter, type SplitterApi, type SplitterOptions } from './create-splitter.js';

const SplitterContext = createContext<(SplitterApi & { panelId: string; nextPanel: () => number }) | undefined>(
  undefined,
);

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
  let panels = 0;
  return (
    <SplitterContext.Provider value={{ ...api, panelId: ids.panel, nextPanel: () => panels++ }}>
      <Polymorphic
        tag="div"
        {...rest}
        data-orientation={api.orientation()}
        style={`display:flex;flex-direction:${api.orientation() === 'vertical' ? 'column' : 'row'};${typeof own.style === 'string' ? own.style : ''}`}
      />
    </SplitterContext.Provider>
  );
}

/** The first panel takes its share; the second takes the rest. */
function Panel(props: PartProps<'div'>): Renderable {
  const api = useSplitter();
  const first = api.nextPanel() === 0;
  const [own, rest] = splitProps(props, ['style']);
  return (
    <Polymorphic
      tag="div"
      id={first ? api.panelId : undefined}
      {...rest}
      style={`${first ? `flex:0 0 ${api.size()}%` : 'flex:1 1 0'};overflow:auto;min-width:0;min-height:0;${typeof own.style === 'string' ? own.style : ''}`}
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
