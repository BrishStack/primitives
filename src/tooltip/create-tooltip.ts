import { effect, onCleanup, signal, untrack } from '@brishstack/signals';
import { createControllable } from '../internal/controllable.js';
import { createIds } from '../internal/ids.js';
import { registerLayer } from '../internal/layers.js';
import { createPosition, type Placement } from '../positioning/index.js';

/** Shared by the tooltips of one `Tooltip.Provider`: their delays, and when one last closed. */
export interface TooltipGroup {
  openDelay: () => number;
  closeDelay: () => number;
  skipDelay: () => number;
  closedAt: number;
}

export interface TooltipOptions {
  /** The open state when the parent owns it. `undefined` leaves it to the tooltip. */
  open?: (() => boolean | undefined) | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** How long to hover before it opens, in ms. Default 700. */
  openDelay?: number | undefined;
  /** How long after the pointer leaves it closes, in ms. Default 300. */
  closeDelay?: number | undefined;
  /** Default `'top'`. */
  placement?: Placement | undefined;
  /** The gap to the trigger. Default 0. */
  offset?: number | undefined;
  disabled?: boolean | undefined;
  /** Default: the trigger's computed direction. */
  dir?: 'ltr' | 'rtl' | undefined;
  group?: TooltipGroup | undefined;
}

export type TooltipApi = ReturnType<typeof createTooltip>;

/**
 * A short description shown on hover (mouse and pen, not touch) and on keyboard focus. It never takes
 * focus and holds nothing to act on: for that, use a Popover.
 */
export function createTooltip(options: TooltipOptions = {}) {
  const [open, setOpen] = createControllable({
    value: () => options.open?.(),
    defaultValue: options.defaultOpen ?? false,
    onChange: (value) => options.onOpenChange?.(value),
  });
  const ids = createIds('trigger', 'content');
  const [triggerEl, setTriggerEl] = signal<HTMLElement | undefined>(undefined);
  const [contentEl, setContentEl] = signal<HTMLElement | undefined>(undefined);
  let timer: ReturnType<typeof setTimeout> | undefined;
  // Set by a press on the trigger: the pointer is still there, and it should not open again.
  let suppressed = false;

  const stop = () => clearTimeout(timer);
  const show = () => {
    stop();
    if (!options.disabled) setOpen(true);
  };
  const hide = () => {
    stop();
    if (untrack(open) && options.group) options.group.closedAt = Date.now();
    setOpen(false);
  };
  const scheduleShow = () => {
    stop();
    if (options.disabled || suppressed || untrack(open)) return;
    const group = options.group;
    const skip = group !== undefined && Date.now() - group.closedAt <= group.skipDelay();
    timer = setTimeout(show, skip ? 0 : (options.openDelay ?? group?.openDelay() ?? 700));
  };
  const scheduleHide = () => {
    stop();
    timer = setTimeout(hide, options.closeDelay ?? options.group?.closeDelay() ?? 300);
  };
  onCleanup(stop);

  // Escape closes it first, before anything beneath it. It takes no outside press.
  effect(() => {
    if (!open()) return;
    onCleanup(
      registerLayer({
        node: contentEl,
        onEscape: (event) => {
          event.preventDefault();
          hide();
        },
      }),
    );
  });

  const position = createPosition({
    anchor: triggerEl,
    floating: contentEl,
    open,
    placement: () => options.placement ?? 'top',
    get offset() {
      return options.offset;
    },
    dir: () => {
      if (options.dir) return options.dir;
      const anchor = triggerEl();
      return anchor && getComputedStyle(anchor).direction === 'rtl' ? 'rtl' : 'ltr';
    },
  });

  return {
    open,
    ids,
    position,
    show,
    hide,
    trigger: triggerEl,
    registerTrigger: (el: HTMLElement | undefined) => setTriggerEl(el),
    registerContent: (el: HTMLElement | undefined) => setContentEl(el),
    getTriggerProps() {
      return {
        get 'aria-describedby'() {
          return open() ? ids.content : undefined;
        },
        get 'data-state'() {
          return open() ? 'open' : 'closed';
        },
        onPointerEnter: (event: PointerEvent) => {
          if (event.pointerType !== 'touch') scheduleShow();
        },
        onPointerLeave: () => {
          suppressed = false;
          scheduleHide();
        },
        onPointerDown: () => {
          suppressed = true;
          hide();
        },
        onFocus: (event: FocusEvent) => {
          if ((event.target as Element).matches(':focus-visible')) show();
        },
        onBlur: () => hide(),
        ref: (el: HTMLElement) => setTriggerEl(el),
      };
    },
    getContentProps() {
      return {
        id: ids.content,
        role: 'tooltip' as const,
        get 'data-state'() {
          return open() ? 'open' : 'closed';
        },
        onPointerEnter: stop,
        onPointerLeave: (event: PointerEvent) => {
          if (event.pointerType !== 'touch') scheduleHide();
        },
        ref: (el: HTMLElement) => setContentEl(el),
      };
    },
  };
}
