import { type Renderable, splitProps } from '@brishstack/js';
import { composeHandlers } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createToggle, type ToggleOptions } from './create-toggle.js';

export type ToggleProps = PartProps<'button'> & Omit<ToggleOptions, 'pressed'> & { pressed?: boolean | undefined };

/** A button that stays pressed until pressed again. Name an icon-only one with `aria-label`. */
export function Toggle(props: ToggleProps): Renderable {
  const [own, rest] = splitProps(props, ['pressed', 'defaultPressed', 'onPressedChange', 'disabled', 'onClick']);
  const toggle = createToggle({
    pressed: () => own.pressed,
    defaultPressed: own.defaultPressed,
    onPressedChange: (value) => own.onPressedChange?.(value),
    get disabled() {
      return own.disabled;
    },
  });
  const base = toggle.getProps();
  return (
    <Polymorphic
      tag="button"
      type={props.as === undefined || props.as === 'button' ? 'button' : undefined}
      {...rest}
      {...base}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, base.onClick)}
    />
  );
}
