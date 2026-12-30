// Written by `npm run angular`, from `src/components/label`.
import { Directive } from '@angular/core';
import { labelParts } from '../../components/label/describe.js';
import { Piece, provides } from './make.js';

/** A `label`. Clicking it repeatedly does not select its text. */
@Directive({
  selector: '[bsLabel]',
  providers: provides(() => LabelRoot, 'Label'),
})
export class LabelRoot extends Piece {
  protected readonly $of = [labelParts, 'Root'] as const;
}

/** A `label`. Clicking it repeatedly does not select its text. */
export const Label = [LabelRoot] as const;
