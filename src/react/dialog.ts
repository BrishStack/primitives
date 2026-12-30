import { dialogParts } from '../dialog/describe.js';
import { reactParts } from './make.js';

/** The parts of a dialog: `Root` owns the state, and the others read it. */
export const Dialog = reactParts(dialogParts);
