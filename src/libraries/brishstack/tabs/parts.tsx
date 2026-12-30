import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { type TabsRootOptions, tabsParts } from '../../../components/tabs/describe.js';

export type TabsRootProps = PartProps<'div'> & TabsRootOptions;

/** Panels shown one at a time, chosen by a row of tabs. */
export const Tabs = brishParts(tabsParts);
