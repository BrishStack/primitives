// Written by `npm run angular`, from `src/components/scroll-area`.
import { Directive } from '@angular/core';
import { scrollAreaParts } from '../../components/scroll-area/describe.js';
import { Piece, provides } from './make.js';

/** A box that scrolls, reachable by keyboard so that it can be scrolled without a mouse. It uses the browser's scrollbars. Give it `aria-label` or `aria-labelledby`. */
@Directive({
  selector: '[bsScrollArea]',
  providers: provides(() => ScrollAreaRoot, 'ScrollArea'),
})
export class ScrollAreaRoot extends Piece {
  protected readonly $of = [scrollAreaParts, 'Root'] as const;
}

export const ScrollArea = [ScrollAreaRoot] as const;
