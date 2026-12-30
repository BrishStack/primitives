// Written by `npm run angular`, from `src/components/progress`.
import { Directive, input } from '@angular/core';
import { progressParts } from '../../components/progress/describe.js';
import { type Digits, type Option, Piece, provides, toNumber } from './make.js';

@Directive({
  selector: '[bsProgress]',
  providers: provides(() => ProgressRoot, 'Progress'),
})
export class ProgressRoot extends Piece {
  protected readonly $of = [progressParts, 'Root'] as const;
  /** Default 100. */
  readonly max = input<Option<typeof progressParts, 'Root', 'max'>, Digits<typeof progressParts, 'Root', 'max'>>(
    undefined,
    { transform: toNumber },
  );
  /** The text read out. Default: the percentage. */
  readonly getValueLabel = input<Option<typeof progressParts, 'Root', 'getValueLabel'>>();
  /** How far along, from 0 to `max`. `undefined` or `null` means it is not known. */
  readonly value = input<Option<typeof progressParts, 'Root', 'value'>, Digits<typeof progressParts, 'Root', 'value'>>(
    undefined,
    { transform: toNumber },
  );
}

@Directive({
  selector: '[bsProgressIndicator]',
})
export class ProgressIndicator extends Piece {
  protected readonly $of = [progressParts, 'Indicator'] as const;
}

/** A progress bar. Give `Root` an accessible name. */
export const Progress = [ProgressRoot, ProgressIndicator] as const;
