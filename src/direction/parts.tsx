import { type Renderable, splitProps, useContext } from '@brishstack/js';
import { type Direction, DirectionContext } from '../internal/direction.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';

/** The direction set by the nearest `DirectionProvider`. */
export const useDirection = (): Direction => useContext(DirectionContext) ?? 'ltr';

/**
 * Sets `dir` on its element, and tells portalled content that has no trigger (a dialog opened from
 * code) which way to lay out.
 */
export function DirectionProvider(props: PartProps<'div'> & { dir: Direction }): Renderable {
  const [own, rest] = splitProps(props, ['dir']);
  return (
    <DirectionContext.Provider value={own.dir}>
      <Polymorphic tag="div" {...rest} dir={own.dir} />
    </DirectionContext.Provider>
  );
}
