import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { type ListboxRootOptions, listboxParts } from '../../../components/listbox/describe.js';

export type ListboxRootProps = PartProps<'div'> & ListboxRootOptions;

/** A list to choose from, one or many. Name it with `aria-label`. */
export const Listbox = brishParts(listboxParts);
