import { effect, memo, onCleanup, signal, untrack } from '@brishstack/js';
import { createControllable } from '../internal/controllable.js';
import { createFocusScope, tabbables } from '../internal/focus.js';
import { hideOthers } from '../internal/hide-others.js';
import { createIds } from '../internal/ids.js';
import { registerLayer } from '../internal/layers.js';
import { lockScroll } from '../internal/scroll-lock.js';
import { warn } from '../internal/warn.js';

export interface DialogOptions {
  /** The open state when the parent owns it. `undefined` leaves it to the dialog. */
  open?: (() => boolean | undefined) | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** Trap focus, lock page scroll and hide the page behind. Default: yes. */
  modal?: boolean | undefined;
  /** Default: yes. */
  closeOnEscape?: boolean | undefined;
  /** Default: yes. */
  closeOnOutsidePress?: boolean | undefined;
  /** Text the dialog adds itself. */
  labels?: { close?: string | undefined } | undefined;
  /** Before focus moves in. `event.preventDefault()` leaves focus where it is. */
  onOpenAutoFocus?: ((event: Event) => void) | undefined;
  /** Before focus returns to the trigger. `event.preventDefault()` leaves focus where it is. */
  onCloseAutoFocus?: ((event: Event) => void) | undefined;
  /** Escape was pressed. `event.preventDefault()` keeps the dialog open. */
  onEscapeKeyDown?: ((event: KeyboardEvent) => void) | undefined;
  /** A press landed outside. `event.preventDefault()` keeps the dialog open. */
  onPointerDownOutside?: ((event: PointerEvent | FocusEvent) => void) | undefined;
  /** What to focus first. Default: the first tabbable in the content. */
  initialFocus?: (() => HTMLElement | null | undefined) | undefined;
  /** `'alertdialog'` is for `AlertDialog`. */
  role?: 'dialog' | 'alertdialog' | undefined;
  /** Warn in development when there is no Title. Default: yes. A popover does not need one. */
  requireTitle?: boolean | undefined;
}

export type DialogApi = ReturnType<typeof createDialog>;

/**
 * The behaviour of a dialog: open state, ids, and the props for each part. Spread the props onto
 * your elements, or use the `Dialog` components, which do it for you. While open and modal it moves
 * focus in and traps it, locks page scroll, hides the page behind from assistive technology, and
 * closes on Escape and on a press outside, putting focus back on the trigger.
 *
 * Read the options lazily: an object with getters stays live.
 */
export function createDialog(options: DialogOptions = {}) {
  const [open, setOpen] = createControllable({
    value: () => options.open?.(),
    defaultValue: options.defaultOpen ?? false,
    onChange: (value) => options.onOpenChange?.(value),
  });
  const ids = createIds('trigger', 'content', 'title', 'description');
  const modal = () => options.modal ?? true;
  const state = () => (open() ? 'open' : 'closed');
  const close = () => setOpen(false);

  const [contentEl, setContentEl] = signal<HTMLElement | undefined>(undefined);
  const [titles, setTitles] = signal(0);
  const [descriptions, setDescriptions] = signal(0);
  let triggerEl: HTMLElement | undefined;

  const dismiss = (event: Event) => {
    if (!event.defaultPrevented) close();
  };

  // Everything that must be true while the dialog is open, set up in an order that its cleanup,
  // which runs backwards, can undo: the page is made reachable again before focus goes back to the
  // trigger, which is inert while the page is hidden.
  // Memos, so that a new value that means the same does not tear down and move the focus.
  const isOpen = memo(() => Boolean(open()));
  const modality = memo(() => modal());
  effect(() => {
    const node = contentEl();
    if (!isOpen() || !node) return;
    const isModal = modality();
    // Set when a press or focus outside closes a non-modal layer: focus then stays where the user put it.
    let leftByOutside = false;
    const undo: (() => void)[] = [];
    untrack(() => {
      undo.push(
        createFocusScope({
          node: () => node,
          trapped: () => isModal,
          restoreFocus: true,
          initialFocus: options.initialFocus,
          onOpenAutoFocus: options.onOpenAutoFocus,
          onCloseAutoFocus: (event) => {
            options.onCloseAutoFocus?.(event);
            if (event.defaultPrevented) return;
            if (leftByOutside) {
              event.preventDefault();
              return;
            }
            // A click does not focus a button in every browser, so the trigger is focused by name.
            // With no trigger, focus goes back to where it was.
            if (!triggerEl?.isConnected) return;
            event.preventDefault();
            triggerEl.focus();
          },
        }),
      );
      undo.push(
        registerLayer({
          node: () => node,
          trigger: () => triggerEl,
          dismissOnFocusOutside: !isModal,
          onEscape: (event) => {
            if (!(options.closeOnEscape ?? true)) return;
            options.onEscapeKeyDown?.(event);
            dismiss(event);
          },
          onOutsidePress: (event) => {
            if (!(options.closeOnOutsidePress ?? true)) return;
            options.onPointerDownOutside?.(event);
            leftByOutside = !isModal && !event.defaultPrevented;
            dismiss(event);
          },
        }),
      );
      if (isModal) {
        undo.push(lockScroll());
        undo.push(hideOthers(node));
      }
      if (!isModal) {
        const onKeyDown = (event: KeyboardEvent) => {
          if (event.key !== 'Tab' || !triggerEl?.isConnected) return;
          const items = tabbables(node);
          const edge = event.shiftKey ? items[0] : items[items.length - 1];
          if (event.target !== edge && !(event.shiftKey && event.target === node)) return;
          triggerEl.focus();
          if (event.shiftKey) {
            event.preventDefault();
            return;
          }
          // Left alone, the browser now moves on from the trigger.
          leftByOutside = true;
          close();
        };
        node.addEventListener('keydown', onKeyDown);
        undo.push(() => node.removeEventListener('keydown', onKeyDown));
      }
    });
    onCleanup(() => {
      for (const fn of undo.reverse()) fn();
    });
  });

  // The title registers itself after the content renders, so look a moment later.
  effect(() => {
    if (!open() || options.requireTitle === false) return;
    queueMicrotask(() => {
      if (untrack(open) && untrack(titles) === 0)
        warn(true, 'Dialog needs a Title, so that it has an accessible name.');
    });
  });

  return {
    open,
    setOpen: (value: boolean) => setOpen(value),
    close,
    modal,
    ids,
    labels: options.labels,
    registerTrigger(el: HTMLElement | undefined) {
      triggerEl = el;
    },
    registerContent(el: HTMLElement | undefined) {
      setContentEl(el);
    },
    /** The element that opens it, and the content, once they exist. */
    trigger: () => triggerEl,
    content: contentEl,
    hasTitle: () => titles() > 0,
    hasDescription: () => descriptions() > 0,
    /** For a `Title` part: counts it while it is mounted, and returns the function that uncounts it. */
    registerTitle() {
      setTitles((n) => n + 1);
      return () => setTitles((n) => n - 1);
    },
    registerDescription() {
      setDescriptions((n) => n + 1);
      return () => setDescriptions((n) => n - 1);
    },
    getTriggerProps() {
      return {
        id: ids.trigger,
        'aria-haspopup': 'dialog' as const,
        get 'aria-expanded'() {
          return open() ? 'true' : 'false';
        },
        'aria-controls': ids.content,
        get 'data-state'() {
          return state();
        },
        onClick: () => setOpen(!untrack(open)),
        ref: (el: HTMLElement) => {
          triggerEl = el;
        },
      };
    },
    getOverlayProps() {
      return {
        get 'data-state'() {
          return state();
        },
      };
    },
    getContentProps() {
      return {
        id: ids.content,
        role: options.role ?? 'dialog',
        get 'aria-modal'() {
          return modal() ? ('true' as const) : undefined;
        },
        get 'aria-labelledby'() {
          return titles() > 0 ? ids.title : undefined;
        },
        get 'aria-describedby'() {
          return descriptions() > 0 ? ids.description : undefined;
        },
        tabindex: -1,
        get 'data-state'() {
          return state();
        },
        ref: (el: HTMLElement) => setContentEl(el),
      };
    },
    getTitleProps() {
      return { id: ids.title };
    },
    getDescriptionProps() {
      return { id: ids.description };
    },
    getCloseProps() {
      return { onClick: close };
    },
  };
}
