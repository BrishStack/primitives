import type { Renderable } from '@brishstack/js';
import { brishParts } from '../internal/brish.js';
import { type AlertDialogRootOptions, alertDialogParts } from '../../../components/alert-dialog/describe.js';

export type AlertDialogRootProps = AlertDialogRootOptions & { children?: Renderable };

/** The parts of an alert dialog. There is no `Close`: the user picks `Cancel` or `Action`. */
export const AlertDialog = brishParts(alertDialogParts);
