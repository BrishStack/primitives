import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { type SeparatorOptions, separatorParts } from './describe.js';

export type SeparatorProps = PartProps<'div'> & SeparatorOptions;

/** A line between groups of content. */
export const Separator = brishParts(separatorParts).Root;
