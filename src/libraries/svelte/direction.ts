import type { Component, Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { Direction } from '../../internal/direction.js';
import DirectionFile from './Direction.svelte';
import { DIRECTION, take, useLive } from './live.js';

/** The direction set by the nearest `DirectionProvider`, as a function. */
export const useDirection = (): (() => Direction) => {
  const direction = take(DIRECTION) as (() => Direction) | undefined;
  const live = useLive(() => ({ now: direction?.() ?? 'ltr' }));
  return () => live().now as Direction;
};

export type DirectionProviderProps = Omit<HTMLAttributes<HTMLDivElement>, 'dir' | 'children'> & {
  dir: Direction;
  locale?: string | undefined;
  children?: Snippet;
};
/**
 * Sets `dir` on its element, and tells content with no trigger, elsewhere on the page, which way to lay out. `locale`
 * is the default for the dates and numbers inside.
 */
export const DirectionProvider = DirectionFile as unknown as Component<DirectionProviderProps>;
