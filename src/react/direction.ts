import { createElement, type ReactNode, useContext } from 'react';
import type { Direction } from '../internal/direction.js';
import { DirectionContext } from './make.js';

/** The direction set by the nearest `DirectionProvider`. */
export const useDirection = (): Direction => useContext(DirectionContext) ?? 'ltr';

/** Sets `dir` on its element, and tells content with no trigger, elsewhere on the page, which way to lay out. */
export function DirectionProvider(props: { dir: Direction; children?: ReactNode }): ReactNode {
  return createElement(DirectionContext.Provider, { value: props.dir }, createElement('div', props));
}
