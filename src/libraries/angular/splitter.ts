// Written by `npm run angular`, from `src/components/splitter`.
import { Directive, input, output } from '@angular/core';
import { splitterParts } from '../../components/splitter/describe.js';
import { type Digits, type Option, Piece, type Told, provides, toNumber } from './make.js';

@Directive({
  selector: '[bsSplitter]',
  providers: provides(() => SplitterRoot, 'Splitter'),
})
export class SplitterRoot extends Piece {
  protected readonly $of = [splitterParts, 'Root'] as const;
  readonly defaultSize = input<
    Option<typeof splitterParts, 'Root', 'defaultSize'>,
    Digits<typeof splitterParts, 'Root', 'defaultSize'>
  >(undefined, { transform: toNumber });
  readonly sizeChange = output<Told<typeof splitterParts, 'Root', 'onSizeChange'>>();
  readonly min = input<Option<typeof splitterParts, 'Root', 'min'>, Digits<typeof splitterParts, 'Root', 'min'>>(
    undefined,
    { transform: toNumber },
  );
  readonly max = input<Option<typeof splitterParts, 'Root', 'max'>, Digits<typeof splitterParts, 'Root', 'max'>>(
    undefined,
    { transform: toNumber },
  );
  readonly step = input<Option<typeof splitterParts, 'Root', 'step'>, Digits<typeof splitterParts, 'Root', 'step'>>(
    undefined,
    { transform: toNumber },
  );
  /** `'horizontal'` (default) puts the panels side by side. */
  readonly orientation = input<Option<typeof splitterParts, 'Root', 'orientation'>>();
  /** The first panel's share, in percent. */
  readonly size = input<Option<typeof splitterParts, 'Root', 'size'>, Digits<typeof splitterParts, 'Root', 'size'>>(
    undefined,
    { transform: toNumber },
  );
}

/** The first panel takes its share; the second takes the rest. While one scrolls, Tab stops at it. */
@Directive({
  selector: '[bsSplitterPanel]',
})
export class SplitterPanel extends Piece {
  protected readonly $of = [splitterParts, 'Panel'] as const;
}

/** The divider. Name it with `aria-label`. */
@Directive({
  selector: '[bsSplitterHandle]',
})
export class SplitterHandle extends Piece {
  protected readonly $of = [splitterParts, 'Handle'] as const;
}

/** Resizable panels. */
export const Splitter = [SplitterRoot, SplitterPanel, SplitterHandle] as const;
