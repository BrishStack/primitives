import { untrack } from '@brishstack/signals';
import { part, single } from '../../internal/describe.js';
import { createFocusScope, type FocusScopeOptions } from '../../internal/focus.js';
import { whileThere } from '../../internal/while-there.js';

export type FocusScopeRootOptions = Pick<FocusScopeOptions, 'initialFocus' | 'onOpenAutoFocus' | 'onCloseAutoFocus'> & {
  /** Keep Tab and focus inside. */
  trapped?: boolean | undefined;
  /** Put focus back where it was when the scope ends. Default: yes. */
  restoreFocus?: boolean | undefined;
};

/** Moves focus into its element when it mounts, optionally traps it there, and gives it back when it unmounts. */
export const focusScopeParts = single(
  'FocusScope',
  part(
    'div',
    (_: unknown, user: FocusScopeRootOptions) => ({
      props: {
        tabindex: -1,
        ref: whileThere((el) =>
          untrack(() =>
            createFocusScope({
              node: () => el,
              trapped: () => user.trapped ?? false,
              restoreFocus: user.restoreFocus ?? true,
              initialFocus: user.initialFocus,
              onOpenAutoFocus: user.onOpenAutoFocus,
              onCloseAutoFocus: user.onCloseAutoFocus,
            }),
          ),
        ),
      },
    }),
    {
      own: ['trapped', 'restoreFocus', 'initialFocus', 'onOpenAutoFocus', 'onCloseAutoFocus'],
      yields: ['tabindex'],
    },
  ),
);
