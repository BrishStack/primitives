import type { Renderable } from '@brishstack/js';
import { brishParts } from '../internal/brish.js';
import { type ComboboxRootOptions, comboboxParts } from './describe.js';

export type ComboboxRootProps = ComboboxRootOptions & { children?: Renderable };

/** A text field with a list of suggestions that you filter. */
export const Combobox = brishParts(comboboxParts);
