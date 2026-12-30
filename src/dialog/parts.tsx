import { createContext, type Renderable } from '@brishstack/js';
import { brishParts } from '../internal/brish.js';
import type { DialogApi, DialogOptions } from './create-dialog.js';
import { type DialogRootOptions, dialogParts } from './describe.js';

export const DialogContext = createContext<DialogApi | undefined>(undefined);

export type DialogRootProps = DialogRootOptions & { children?: Renderable };

/** `Root`'s props as options, read when used, so they stay live. */
export function rootOptions(props: DialogRootProps): DialogOptions {
  return {
    open: () => props.open,
    defaultOpen: props.defaultOpen,
    onOpenChange: (open) => props.onOpenChange?.(open),
    get modal() {
      return props.modal;
    },
    get closeOnEscape() {
      return props.closeOnEscape;
    },
    get closeOnOutsidePress() {
      return props.closeOnOutsidePress;
    },
    get labels() {
      return props.labels;
    },
    onOpenAutoFocus: (event) => props.onOpenAutoFocus?.(event),
    onCloseAutoFocus: (event) => props.onCloseAutoFocus?.(event),
    onEscapeKeyDown: (event) => props.onEscapeKeyDown?.(event),
    onPointerDownOutside: (event) => props.onPointerDownOutside?.(event),
  };
}

/** The parts of a dialog: `Root` owns the state, and the others read it. */
export const Dialog = brishParts(dialogParts, DialogContext);
