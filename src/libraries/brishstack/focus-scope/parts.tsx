import type { Renderable } from '@brishstack/js';
import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { type FocusScopeRootOptions, focusScopeParts } from '../../../components/focus-scope/describe.js';

export type FocusScopeProps = FocusScopeRootOptions & { children?: Renderable } & PartProps<'div'>;

/** Moves focus into its element when it mounts, optionally traps it there, and gives it back when it unmounts. */
export const FocusScope = brishParts(focusScopeParts).Root;
