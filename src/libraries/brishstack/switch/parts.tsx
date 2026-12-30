import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { type SwitchRootOptions, switchParts } from '../../../components/switch/describe.js';

export type SwitchRootProps = PartProps<'button'> & SwitchRootOptions;

/** A switch built on a button, with a native input behind it for forms. */
export const Switch = brishParts(switchParts);
