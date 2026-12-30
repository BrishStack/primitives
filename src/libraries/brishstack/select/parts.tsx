import type { Renderable } from '@brishstack/js';
import { brishParts } from '../internal/brish.js';
import { type SelectRootOptions, selectParts } from '../../../components/select/describe.js';

export type SelectRootProps = SelectRootOptions & { children?: Renderable };

/** A button that opens a list to choose one value from. Name `Trigger` with `aria-label` or a label. */
export const Select = brishParts(selectParts);
