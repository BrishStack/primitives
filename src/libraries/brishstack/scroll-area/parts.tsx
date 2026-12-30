import { brishParts } from '../internal/brish.js';
import { scrollAreaParts } from '../../../components/scroll-area/describe.js';

/**
 * A box that scrolls, reachable by keyboard so that it can be scrolled without a mouse. It uses the
 * browser's scrollbars. Give it `aria-label` or `aria-labelledby`.
 */
export const ScrollArea = brishParts(scrollAreaParts).Root;
