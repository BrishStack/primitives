import { effect, signal, untrack } from '@brishstack/signals';
import { createDialog, type DialogOptions } from '../dialog/create-dialog.js';
import { whileThere } from '../../internal/while-there.js';
import { warn } from '../../internal/warn.js';

/** A dialog's options, without the ones an alert dialog fixes: it is always modal and never closes on an outside press. */
export type AlertDialogOptions = Omit<DialogOptions, 'modal' | 'closeOnOutsidePress' | 'role' | 'initialFocus'>;

export type AlertDialogApi = ReturnType<typeof createAlertDialog>;

/**
 * A dialog that must be answered: `role="alertdialog"`, modal, not dismissed by a press outside, and
 * focus starts on Cancel, so that Enter does not run the destructive action. Escape counts as Cancel.
 */
export function createAlertDialog(options: AlertDialogOptions = {}) {
  let cancelEl: HTMLElement | undefined;
  const [cancels, setCancels] = signal(0);
  // Inherited, not copied: the options stay lazily read.
  const dialog = createDialog(
    Object.create(options, {
      modal: { value: true },
      closeOnOutsidePress: { value: false },
      role: { value: 'alertdialog' },
      initialFocus: { value: () => cancelEl },
    }) as DialogOptions,
  );

  // The parts register as the content is drawn, so look a moment after that.
  effect(() => {
    if (!dialog.open() || !dialog.content()) return;
    queueMicrotask(() => {
      if (!untrack(dialog.open)) return;
      warn(!untrack(dialog.hasDescription), 'AlertDialog needs a Description, so the user knows what they decide.');
      warn(untrack(cancels) === 0, 'AlertDialog needs a Cancel, the safe way out.');
    });
  });

  const registerCancel = () => {
    setCancels((n) => n + 1);
    return () => setCancels((n) => n - 1);
  };

  return {
    ...dialog,
    registerCancel,
    getCancelProps() {
      return {
        onClick: dialog.close,
        ref: whileThere((el) => {
          cancelEl = el;
          const gone = registerCancel();
          return () => {
            cancelEl = undefined;
            gone();
          };
        }),
      };
    },
    getActionProps() {
      return { onClick: dialog.close };
    },
  };
}
