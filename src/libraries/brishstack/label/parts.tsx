import { brishParts } from '../internal/brish.js';
import { labelParts } from '../../../components/label/describe.js';

/** A `label`. Clicking it repeatedly does not select its text. */
export const Label = brishParts(labelParts).Root;
