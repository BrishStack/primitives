import { describe, part } from '../../internal/describe.js';
import { formInput } from '../../internal/form.js';
import { createSwitch, type SwitchApi, type SwitchOptions } from './create-switch.js';

export type SwitchRootOptions = Omit<SwitchOptions, 'checked'> & {
  checked?: boolean | undefined;
  name?: string | undefined;
  /** What a form sends when checked. Default `'on'`. */
  value?: string | undefined;
};

/** A switch built on a button, with a native input behind it for forms. */
export const switchParts = describe<SwitchRootOptions>()({
  name: 'Switch',
  create: createSwitch,
  live: ['checked'],
  root: part(
    'button',
    (toggle: SwitchApi, user: SwitchRootOptions) => ({
      props: toggle.getProps(),
      after: [
        formInput({
          get name() {
            return user.name;
          },
          get value() {
            return user.value;
          },
          get checked() {
            return toggle.checked();
          },
          get defaultChecked() {
            return user.defaultChecked ?? false;
          },
          onReset: () => toggle.setChecked(user.defaultChecked ?? false),
          get required() {
            return user.required;
          },
          get disabled() {
            return user.disabled;
          },
        }),
      ],
    }),
    { own: ['checked', 'defaultChecked', 'onCheckedChange', 'disabled', 'required', 'name', 'value'] },
  ),
  parts: {
    /** The part that moves. */
    Thumb: part('span', (toggle: SwitchApi) => ({ props: toggle.getThumbProps() })),
  },
});
