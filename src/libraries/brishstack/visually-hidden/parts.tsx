import { brishParts } from '../internal/brish.js';
import { visuallyHiddenParts } from '../../../components/visually-hidden/describe.js';

/** Out of sight, but read by screen readers: the text of an icon button, say. */
export const VisuallyHidden = brishParts(visuallyHiddenParts).Root;
