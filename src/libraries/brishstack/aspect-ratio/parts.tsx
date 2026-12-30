import { brishParts } from '../internal/brish.js';
import { aspectRatioParts } from '../../../components/aspect-ratio/describe.js';

/** A box that keeps its width-to-height ratio. */
export const AspectRatio = brishParts(aspectRatioParts).Root;
