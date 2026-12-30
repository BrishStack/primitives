import { h, inject, type IntrinsicElementAttributes, provide, type SetupContext } from 'vue';
import type { Direction } from '../../internal/direction.js';
import { DIRECTION, LOCALE, useOptions } from './make.js';

/** The direction set by the nearest `DirectionProvider`, as a function. */
export const useDirection = (): (() => Direction) => inject(DIRECTION, () => 'ltr' as const);

/**
 * Sets `dir` on its element, and tells content with no trigger, elsewhere on the page, which way to lay out. `locale`
 * is the default for the dates and numbers inside.
 */
export const DirectionProvider = {
  name: 'DirectionProvider',
  inheritAttrs: false,
  setup(_: unknown, context: SetupContext) {
    const view = useOptions(context);
    const around = inject(LOCALE, () => undefined);
    provide(DIRECTION, () => view.dir as Direction);
    provide(LOCALE, () => (view.locale as string | undefined) ?? around());
    return () => {
      const { locale: _, ...rest } = context.attrs;
      return h('div', rest, context.slots.default?.());
    };
  },
} as unknown as new () => {
  $props: IntrinsicElementAttributes['div'] & { dir: Direction; locale?: string | undefined };
  $slots: { default?: () => unknown };
};
