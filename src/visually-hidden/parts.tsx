import { styleText } from '../internal/style.js';
import { type Renderable, splitProps } from '@brishstack/js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';

const HIDDEN =
  'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0;';

/** Out of sight, but read by screen readers: the text of an icon button, say. */
export function VisuallyHidden(props: PartProps<'span'>): Renderable {
  const [own, rest] = splitProps(props, ['style']);
  return <Polymorphic tag="span" {...rest} style={HIDDEN + styleText(own.style)} />;
}
