import { type Renderable, splitProps } from '@brishstack/js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';

export type SeparatorProps = PartProps<'div'> & {
  /** Default `'horizontal'`. */
  orientation?: 'horizontal' | 'vertical' | undefined;
  /** Only for looks: hidden from assistive technology. */
  decorative?: boolean | undefined;
};

/** A line between groups of content. */
export function Separator(props: SeparatorProps): Renderable {
  const [own, rest] = splitProps(props, ['orientation', 'decorative']);
  return (
    <Polymorphic
      tag="div"
      role={own.decorative ? 'none' : 'separator'}
      aria-orientation={!own.decorative && own.orientation === 'vertical' ? 'vertical' : undefined}
      data-orientation={own.orientation ?? 'horizontal'}
      {...rest}
    />
  );
}
