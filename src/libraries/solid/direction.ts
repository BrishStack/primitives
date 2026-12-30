import { dynamic, type JSX } from '@solidjs/web';
import { type Component, createComponent, type Element, omit, useContext } from 'solid-js';
import type { Direction } from '../../internal/direction.js';
import { DirectionContext, fromSolid, LocaleContext, useLive } from './make.js';

/** The direction set by the nearest `DirectionProvider`, as a function. */
export const useDirection = (): (() => Direction) => {
  const direction = useContext(DirectionContext);
  const live = useLive(() => ({ now: direction?.() ?? 'ltr' }));
  return () => live().now as Direction;
};

const Box = /* @__PURE__ */ dynamic(() => 'div' as const, { static: true }) as Component<Record<string, unknown>>;
type DirectionProviderProps = JSX.IntrinsicElements['div'] & { dir: Direction; locale?: string | undefined };

/**
 * Sets `dir` on its element, and tells content with no trigger, elsewhere on the page, which way to lay out. `locale`
 * is the default for the dates and numbers inside.
 */
export function DirectionProvider(props: DirectionProviderProps): Element {
  const around = useContext(LocaleContext);
  const direction = fromSolid(() => props.dir);
  const locale = fromSolid(() => props.locale);
  return createComponent(DirectionContext, {
    value: direction,
    get children() {
      return createComponent(LocaleContext, {
        value: () => locale() ?? around?.(),
        get children() {
          return createComponent(Box, omit(props, 'locale') as Record<string, unknown>);
        },
      });
    },
  });
}
