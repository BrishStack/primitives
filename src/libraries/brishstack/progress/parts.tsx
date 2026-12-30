import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { type ProgressRootOptions, progressParts } from '../../../components/progress/describe.js';

export type ProgressRootProps = PartProps<'div'> & ProgressRootOptions;

/** A progress bar. Give `Root` an accessible name. */
export const Progress = brishParts(progressParts);
