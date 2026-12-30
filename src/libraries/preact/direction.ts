// Written by `npm run preact` from `src/libraries/react/direction.ts`. Change that one.
import { type ComponentPropsWithRef, createElement, type ReactNode, useContext } from 'preact/compat';
import type { Direction } from '../../internal/direction.js';
import { DirectionContext, LocaleContext } from './make.js';

/** The direction set by the nearest `DirectionProvider`. */
export const useDirection = (): Direction => useContext(DirectionContext) ?? 'ltr';

/**
 * Sets `dir` on its element, and tells content with no trigger, elsewhere on the page, which way to lay out. `locale`
 * is the default for the dates and numbers inside.
 */
export function DirectionProvider({
  locale,
  ...rest
}: ComponentPropsWithRef<'div'> & { dir: Direction; locale?: string | undefined }): ReactNode {
  const around = useContext(LocaleContext);
  return createElement(
    DirectionContext.Provider,
    { value: rest.dir },
    createElement(LocaleContext.Provider, { value: locale ?? around }, createElement('div', rest)),
  );
}
