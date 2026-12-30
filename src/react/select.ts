import { selectParts } from '../select/describe.js';
import { reactParts } from './make.js';

/** A button that opens a list to choose one value from. Name `Trigger` with `aria-label` or a label. */
export const Select = reactParts(selectParts);
