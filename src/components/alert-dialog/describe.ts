import { type DialogRootOptions, dialogParts } from '../dialog/describe.js';
import { describe, outside, part } from '../../internal/describe.js';
import { type AlertDialogApi, createAlertDialog } from './create-alert-dialog.js';

export type AlertDialogRootOptions = Omit<DialogRootOptions, 'modal' | 'closeOnOutsidePress'>;

/** The family is a dialog's, so another kind of dialog may be around it. */
const its = (dialog: Partial<AlertDialogApi>): AlertDialogApi => {
  if (!dialog.getCancelProps) throw outside('AlertDialog');
  return dialog as AlertDialogApi;
};

const { Trigger, Overlay, Content, Title, Description } = dialogParts.parts;

/** The parts of an alert dialog. There is no `Close`: the user picks `Cancel` or `Action`. */
export const alertDialogParts = describe<AlertDialogRootOptions>()({
  name: 'AlertDialog',
  family: 'Dialog',
  create: createAlertDialog,
  live: ['open'],
  parts: {
    Trigger,
    Overlay,
    Content,
    Title,
    Description,
    /** The safe way out. Focus starts here. */
    Cancel: part('button', (dialog: AlertDialogApi) => ({ props: its(dialog).getCancelProps() })),
    /** Does the thing, then closes. Call `preventDefault()` in `onClick` to keep the dialog open. */
    Action: part('button', (dialog: AlertDialogApi) => ({ props: its(dialog).getActionProps() })),
  },
});
