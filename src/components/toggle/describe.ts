import { describe, part } from '../../internal/describe.js';
import { createToggle, type ToggleApi, type ToggleOptions } from './create-toggle.js';

export type ToggleRootOptions = Omit<ToggleOptions, 'pressed'> & {
  pressed?: boolean | undefined;
};

/** A button that stays pressed until pressed again. Name an icon-only one with `aria-label`. */
export const toggleParts = describe<ToggleRootOptions>()({
  name: 'Toggle',
  create: createToggle,
  live: ['pressed'],
  root: part('button', (toggle: ToggleApi, _: ToggleRootOptions) => ({ props: toggle.getProps() }), {
    own: ['pressed', 'defaultPressed', 'onPressedChange', 'disabled'],
  }),
  parts: {},
});
