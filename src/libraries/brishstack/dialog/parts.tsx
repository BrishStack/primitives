import type { Renderable } from '@brishstack/js';
import { brishParts } from '../internal/brish.js';
import { type DialogRootOptions, dialogParts } from '../../../components/dialog/describe.js';

export type DialogRootProps = DialogRootOptions & { children?: Renderable };

/** The parts of a dialog: `Root` owns the state, and the others read it. */
export const Dialog = brishParts(dialogParts);
