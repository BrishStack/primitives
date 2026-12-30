// Written by `npm run angular`, from `src/components/separator`.
import { Directive, input } from '@angular/core';
import { separatorParts } from '../../components/separator/describe.js';
import { type Flag, type Option, Piece, provides, toBoolean } from './make.js';

/** A line between groups of content. */
@Directive({
  selector: '[bsSeparator]',
  providers: provides(() => SeparatorRoot, 'Separator'),
})
export class SeparatorRoot extends Piece {
  protected readonly $of = [separatorParts, 'Root'] as const;
  /** Default `'horizontal'`. */
  readonly orientation = input<Option<typeof separatorParts, 'Root', 'orientation'>>();
  /** Only for looks: hidden from assistive technology. */
  readonly decorative = input<
    Option<typeof separatorParts, 'Root', 'decorative'>,
    Flag<typeof separatorParts, 'Root', 'decorative'>
  >(undefined, { transform: toBoolean });
}

/** A line between groups of content. */
export const Separator = [SeparatorRoot] as const;
