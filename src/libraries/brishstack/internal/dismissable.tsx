import { type Renderable, effect, onCleanup } from '@brishstack/js';
import { type Layer, registerLayer } from '../../../internal/layers.js';

export interface DismissableOptions {
  /** The layer's element, once it exists. */
  node: () => Element | null | undefined;
  /** What opened the layer. A press on it does not count as outside. */
  trigger?: (() => Element | null | undefined) | undefined;
  /** Whether the layer is on the stack. Default: always. */
  enabled?: (() => boolean) | undefined;
  /** Whether Escape dismisses. Default: yes. */
  escape?: (() => boolean) | undefined;
  /** Whether a press outside dismisses. Default: yes. */
  outsidePress?: (() => boolean) | undefined;
  /** Whether focus moving outside dismisses too: for a layer that does not trap focus. */
  dismissOnFocusOutside?: boolean | undefined;
  /** Called first. Call `event.preventDefault()` to keep the layer open. */
  onEscape?: ((event: KeyboardEvent) => void) | undefined;
  onOutsidePress?: ((event: PointerEvent | FocusEvent) => void) | undefined;
  /** Called when the layer should close, after the handlers above, unless one prevented it. */
  onDismiss?: (() => void) | undefined;
}

/** Puts a layer on the stack while `enabled()` holds, and takes it off when it stops or the owner is disposed. */
export function createDismissableLayer(options: DismissableOptions): void {
  const layer: Layer = {
    node: options.node,
    trigger: options.trigger,
    dismissOnFocusOutside: options.dismissOnFocusOutside,
    onEscape(event) {
      if (!(options.escape?.() ?? true)) return;
      options.onEscape?.(event);
      if (!event.defaultPrevented) options.onDismiss?.();
    },
    onOutsidePress(event) {
      if (!(options.outsidePress?.() ?? true)) return;
      options.onOutsidePress?.(event);
      if (!event.defaultPrevented) options.onDismiss?.();
    },
  };
  effect(() => {
    if (options.enabled?.() ?? true) onCleanup(registerLayer(layer));
  });
}

/** `createDismissableLayer` as a component: it renders its children as they are. */
export function DismissableLayer(props: DismissableOptions & { children?: Renderable }): Renderable {
  createDismissableLayer(props);
  return props.children;
}
