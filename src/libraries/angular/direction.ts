import { signal } from '@brishstack/signals';
import { Directive, inject, input, type OnChanges, type Signal, computed, untracked } from '@angular/core';
import type { Direction } from '../../internal/direction.js';
import { DIRECTION, LOCALE } from './make.js';

/**
 * `<div bsDirection dir="rtl" locale="ar">` tells content with no trigger, elsewhere on the page, which way to lay out.
 * `locale` is the default for the dates and numbers inside.
 */
@Directive({
  selector: '[bsDirection]',
  host: { '[attr.dir]': 'dir()' },
  providers: [
    { provide: DIRECTION, useFactory: () => inject(DirectionRoot).$dir },
    { provide: LOCALE, useFactory: () => inject(DirectionRoot).$locale },
  ],
})
export class DirectionRoot implements OnChanges {
  readonly dir = input.required<Direction>();
  readonly locale = input<string>();
  readonly #around = inject(LOCALE, { skipSelf: true, optional: true });
  readonly #follow = signal({});
  ngOnChanges(): void {
    untracked(() => this.#follow[1]({}));
  }
  readonly $dir = (): Direction => {
    this.#follow[0]();
    return untracked(this.dir);
  };
  readonly $locale = (): string | undefined => {
    this.#follow[0]();
    return untracked(this.locale) ?? this.#around?.();
  };
}
export const DirectionProvider = [DirectionRoot] as const;

/** The direction set by the nearest `bsDirection`. */
export const injectDirection = (): Signal<Direction> => {
  const root = inject(DirectionRoot, { optional: true });
  return computed(() => root?.dir() ?? 'ltr');
};
