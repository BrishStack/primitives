// Written by `npm run angular`, from `src/components/aspect-ratio`.
import { Directive, input } from '@angular/core';
import { aspectRatioParts } from '../../components/aspect-ratio/describe.js';
import { type Digits, type Option, Piece, provides, toNumber } from './make.js';

/** A box that keeps its width-to-height ratio. */
@Directive({
  selector: '[bsAspectRatio]',
  providers: provides(() => AspectRatioRoot, 'AspectRatio'),
})
export class AspectRatioRoot extends Piece {
  protected readonly $of = [aspectRatioParts, 'Root'] as const;
  readonly ratio = input<
    Option<typeof aspectRatioParts, 'Root', 'ratio'>,
    Digits<typeof aspectRatioParts, 'Root', 'ratio'>
  >(undefined, { transform: toNumber });
}

/** A box that keeps its width-to-height ratio. */
export const AspectRatio = [AspectRatioRoot] as const;
