// Written by `npm run angular`, from `src/components/collapsible`.
import { Directive, input, output } from '@angular/core';
import { collapsibleParts } from '../../components/collapsible/describe.js';
import { type Flag, Leaving, type Option, Piece, type Told, provides, toBoolean } from './make.js';

@Directive({
  selector: '[bsCollapsible]',
  providers: provides(() => CollapsibleRoot, 'Collapsible'),
})
export class CollapsibleRoot extends Piece {
  protected readonly $of = [collapsibleParts, 'Root'] as const;
  readonly defaultOpen = input<
    Option<typeof collapsibleParts, 'Root', 'defaultOpen'>,
    Flag<typeof collapsibleParts, 'Root', 'defaultOpen'>
  >(undefined, { transform: toBoolean });
  readonly openChange = output<Told<typeof collapsibleParts, 'Root', 'onOpenChange'>>();
  readonly disabled = input<
    Option<typeof collapsibleParts, 'Root', 'disabled'>,
    Flag<typeof collapsibleParts, 'Root', 'disabled'>
  >(undefined, { transform: toBoolean });
  readonly open = input<Option<typeof collapsibleParts, 'Root', 'open'>, Flag<typeof collapsibleParts, 'Root', 'open'>>(
    undefined,
    { transform: toBoolean },
  );
}

@Directive({
  selector: '[bsCollapsibleTrigger]',
})
export class CollapsibleTrigger extends Piece {
  protected readonly $of = [collapsibleParts, 'Trigger'] as const;
}

/** Its height is set as `--bs-collapsible-content-height`, so an open or close can be animated in CSS. The content is removed once its closing animation ends. */
@Directive({
  selector: '[bsCollapsibleContent]',
})
export class CollapsibleContent extends Leaving {
  protected readonly $of = [collapsibleParts, 'Content'] as const;
}

/** A section that shows and hides: `Root`, its `Trigger`, and the `Content`. */
export const Collapsible = [CollapsibleRoot, CollapsibleTrigger, CollapsibleContent] as const;
