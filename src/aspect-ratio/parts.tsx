import { type Renderable, splitProps } from '@brishstack/js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';

/** A box that keeps its width-to-height ratio. */
export function AspectRatio(props: PartProps<'div'> & { ratio?: number | undefined }): Renderable {
  const [own, rest] = splitProps(props, ['ratio', 'style']);
  return (
    <Polymorphic
      tag="div"
      {...rest}
      style={`aspect-ratio:${own.ratio ?? 1};${typeof own.style === 'string' ? own.style : ''}`}
    />
  );
}
