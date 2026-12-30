// Written by `npm run angular`, from `src/components/virtual-list`.
import { Component, input } from '@angular/core';
import { virtualListParts } from '../../components/virtual-list/describe.js';
import { type Digits, INSIDE, type Option, PARTS_OF_INNER, Repeated, provides, toNumber } from './make.js';

/** A long list that keeps only what shows in the page. Name it with `aria-label`. */
@Component({
  selector: '[bsVirtualList]',
  template: INSIDE,
  imports: [PARTS_OF_INNER],
  providers: provides(() => VirtualListRoot, 'VirtualList'),
})
export class VirtualListRoot extends Repeated {
  protected readonly $of = [virtualListParts, 'Root'] as const;
  /** Each item's height in pixels: one number, or one for each index. */
  readonly itemSize = input.required<Option<typeof virtualListParts, 'Root', 'itemSize'>>();
  /** Extra items kept on each side. Default 3. */
  readonly overscan = input<
    Option<typeof virtualListParts, 'Root', 'overscan'>,
    Digits<typeof virtualListParts, 'Root', 'overscan'>
  >(undefined, { transform: toNumber });
  readonly count = input.required<
    Option<typeof virtualListParts, 'Root', 'count'>,
    Digits<typeof virtualListParts, 'Root', 'count'>
  >({ transform: toNumber });
  /** The height of the box that scrolls. */
  readonly height = input.required<
    Option<typeof virtualListParts, 'Root', 'height'>,
    Digits<typeof virtualListParts, 'Root', 'height'>
  >({ transform: toNumber });
}

/** A long list that keeps only what shows in the page. Name it with `aria-label`. */
export const VirtualList = [VirtualListRoot] as const;
