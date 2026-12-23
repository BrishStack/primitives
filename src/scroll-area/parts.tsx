import { styleText } from '../internal/style.js';
import { type Renderable, splitProps } from '@brishstack/js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';

/**
 * A box that scrolls, reachable by keyboard so that it can be scrolled without a mouse. It uses the
 * browser's scrollbars. Give it `aria-label` or `aria-labelledby`.
 */
export function ScrollArea(props: PartProps<'div'>): Renderable {
  const [own, rest] = splitProps(props, ['style']);
  const named = () => 'aria-label' in props || 'aria-labelledby' in props;
  return (
    <Polymorphic
      tag="div"
      tabindex={0}
      role={named() ? 'region' : undefined}
      {...rest}
      style={`overflow:auto;${styleText(own.style)}`}
    />
  );
}
