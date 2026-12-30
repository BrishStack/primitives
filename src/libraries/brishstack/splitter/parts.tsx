import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { type SplitterRootOptions, splitterParts } from '../../../components/splitter/describe.js';

export type SplitterRootProps = PartProps<'div'> & SplitterRootOptions;

/** Resizable panels. */
export const Splitter = brishParts(splitterParts);
