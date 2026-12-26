import { ALWAYS_REACHABLE, revealHidden } from './hide-others.js';

/**
 * The stack of open layers (dialogs, popovers, menus). Only the top layer answers Escape and a press
 * outside, so a popover inside a dialog closes first.
 *
 * shortcut: one document. A layer rendered inside an iframe hears nothing from the page's listeners.
 * Upgrade when a component has to layer across documents.
 */
export interface Layer {
  /** The layer's element, once it exists. */
  node: () => Element | null | undefined;
  /** What opened it: a press on it is not "outside", so the trigger can toggle the layer itself. */
  trigger?: (() => Element | null | undefined) | undefined;
  onEscape?: ((event: KeyboardEvent) => void) | undefined;
  onOutsidePress?: ((event: PointerEvent | FocusEvent) => void) | undefined;
  /** Also report focus moving outside, which is right for a layer that does not trap focus. */
  dismissOnFocusOutside?: boolean | undefined;
}

const stack: Layer[] = [];
const top = (): Layer | undefined => stack[stack.length - 1];

/** Whether the event happened in the layer, or on its trigger, in the open shadow roots too. */
function inside(layer: Layer, event: Event): boolean {
  const path = event.composedPath();
  const node = layer.node();
  const trigger = layer.trigger?.();
  return (node != null && path.includes(node)) || (trigger != null && path.includes(trigger));
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || event.isComposing) return;
  top()?.onEscape?.(event);
}

export const inReachable = (event: Event): boolean =>
  event.composedPath().some((el) => el instanceof Element && el.hasAttribute(ALWAYS_REACHABLE));

/**
 * The layer that answers for a press or focus outside: the topmost one that takes it. A layer with
 * no handler (a tooltip) is passed over, but an event inside it is inside, so nothing below it closes.
 */
function outsideLayer(event: Event): Layer | undefined {
  // A press on a toast is not a press outside the dialog under it.
  if (inReachable(event)) return undefined;
  for (let i = stack.length - 1; i >= 0; i--) {
    const layer = stack[i]!;
    if (inside(layer, event)) return undefined;
    if (layer.onOutsidePress) return layer;
  }
  return undefined;
}

let cancelTap: (() => void) | undefined;

function onPointerdown(event: PointerEvent): void {
  cancelTap?.();
  const layer = outsideLayer(event);
  if (!layer?.onOutsidePress) return;
  if (event.pointerType !== 'touch') {
    layer.onOutsidePress(event);
    return;
  }
  // A finger that scrolls the page ends with no click, so a touch counts only once it is a tap.
  const tap = () => {
    cancelTap?.();
    if (stack.includes(layer)) layer.onOutsidePress?.(event);
  };
  cancelTap = () => {
    document.removeEventListener('click', tap, true);
    cancelTap = undefined;
  };
  document.addEventListener('click', tap, true);
}

function onFocusin(event: FocusEvent): void {
  const layer = outsideLayer(event);
  if (layer?.dismissOnFocusOutside) layer.onOutsidePress?.(event);
}

// Capture phase, so a handler that stops the event further down cannot hide it from the layer.
// The casts are because `addEventListener` is typed per event name and these are looked up together.
const listeners: [string, EventListener][] = [
  ['keydown', onKeydown as EventListener],
  ['pointerdown', onPointerdown as EventListener],
  ['focusin', onFocusin as EventListener],
];
/** Adds or removes them on the page. Capture phase, as above. */
export function listenAll(listeners: [string, EventListener][], add: boolean): void {
  for (const [type, listener] of listeners) {
    if (add) document.addEventListener(type, listener, true);
    else document.removeEventListener(type, listener, true);
  }
}

/** Pushes `layer` on the stack, and returns the function that removes it. */
export function registerLayer(layer: Layer): () => void {
  if (stack.length === 0) listenAll(listeners, true);
  stack.push(layer);
  // A layer that opens over a modal one is part of it, wherever in the page it was put.
  const node = layer.node();
  const conceal = node ? revealHidden(node) : undefined;
  return () => {
    const index = stack.indexOf(layer);
    if (index < 0) return;
    conceal?.();
    stack.splice(index, 1);
    if (stack.length === 0) {
      cancelTap?.();
      listenAll(listeners, false);
    }
  };
}

/** Whether `layer` is registered and nothing is above it. */
export function isTopLayer(layer: Layer): boolean {
  return top() === layer;
}

/** Whether the event is in a layer stacked above the layer whose element is `node`. */
export function inLayerAbove(node: Element, event: Event): boolean {
  const index = stack.findIndex((layer) => layer.node() === node);
  return index >= 0 && stack.slice(index + 1).some((layer) => inside(layer, event));
}
