// Written by `npm run angular`, from `src/components/visually-hidden`.
import { Directive } from '@angular/core';
import { visuallyHiddenParts } from '../../components/visually-hidden/describe.js';
import { Piece, provides } from './make.js';

/** Out of sight, but read by screen readers: the text of an icon button, say. */
@Directive({
  selector: '[bsVisuallyHidden]',
  providers: provides(() => VisuallyHiddenRoot, 'VisuallyHidden'),
})
export class VisuallyHiddenRoot extends Piece {
  protected readonly $of = [visuallyHiddenParts, 'Root'] as const;
}

/** Out of sight, but read by screen readers: the text of an icon button, say. */
export const VisuallyHidden = [VisuallyHiddenRoot] as const;
