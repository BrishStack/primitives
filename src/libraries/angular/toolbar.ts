// Written by `npm run angular`, from `src/components/toolbar`.
import { Directive, input } from '@angular/core';
import { toolbarParts } from '../../components/toolbar/describe.js';
import { type Flag, type Option, Piece, provides, toBoolean } from './make.js';

@Directive({
  selector: '[bsToolbar]',
  providers: provides(() => ToolbarRoot, 'Toolbar'),
})
export class ToolbarRoot extends Piece {
  protected readonly $of = [toolbarParts, 'Root'] as const;
  /** Default `'horizontal'`. */
  readonly orientation = input<Option<typeof toolbarParts, 'Root', 'orientation'>>();
  readonly loop = input<Option<typeof toolbarParts, 'Root', 'loop'>, Flag<typeof toolbarParts, 'Root', 'loop'>>(
    undefined,
    { transform: toBoolean },
  );
}

@Directive({
  selector: '[bsToolbarButton]',
})
export class ToolbarButton extends Piece {
  protected readonly $of = [toolbarParts, 'Button'] as const;
}

@Directive({
  selector: '[bsToolbarLink]',
})
export class ToolbarLink extends Piece {
  protected readonly $of = [toolbarParts, 'Link'] as const;
  readonly disabled = input<
    Option<typeof toolbarParts, 'Link', 'disabled'>,
    Flag<typeof toolbarParts, 'Link', 'disabled'>
  >(undefined, { transform: toBoolean });
}

/** A line between groups: it runs across the toolbar. */
@Directive({
  selector: '[bsToolbarSeparator]',
})
export class ToolbarSeparator extends Piece {
  protected readonly $of = [toolbarParts, 'Separator'] as const;
  /** Default `'horizontal'`. */
  readonly orientation = input<Option<typeof toolbarParts, 'Separator', 'orientation'>>();
  /** Only for looks: hidden from assistive technology. */
  readonly decorative = input<
    Option<typeof toolbarParts, 'Separator', 'decorative'>,
    Flag<typeof toolbarParts, 'Separator', 'decorative'>
  >(undefined, { transform: toBoolean });
}

/** Controls grouped in one tab stop. Name it with `aria-label`. */
export const Toolbar = [ToolbarRoot, ToolbarButton, ToolbarLink, ToolbarSeparator] as const;
