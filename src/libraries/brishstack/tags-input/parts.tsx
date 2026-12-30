import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { type TagsInputRootOptions, tagsInputParts } from '../../../components/tags-input/describe.js';

export type TagsInputRootProps = PartProps<'div'> & TagsInputRootOptions;

/** A list of short values typed one after another. */
export const TagsInput = brishParts(tagsInputParts);
