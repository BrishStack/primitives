// Written by `npm run angular`, from `src/components/toggle-group`.
import { Directive, input, output } from '@angular/core';
import { toggleGroupParts } from '../../components/toggle-group/describe.js';
import { type Flag, type Option, Piece, type Told, provides, toBoolean } from './make.js';

@Directive({
  selector: '[bsToggleGroup]',
  providers: provides(() => ToggleGroupRoot, 'ToggleGroup'),
})
export class ToggleGroupRoot extends Piece {
  protected readonly $of = [toggleGroupParts, 'Root'] as const;
  /** `'single'` (default) presses at most one item; `'multiple'` any number. */
  readonly type = input<Option<typeof toggleGroupParts, 'Root', 'type'>>();
  readonly defaultValue = input<Option<typeof toggleGroupParts, 'Root', 'defaultValue'>>();
  readonly valueChange = output<Told<typeof toggleGroupParts, 'Root', 'onValueChange'>>();
  readonly disabled = input<
    Option<typeof toggleGroupParts, 'Root', 'disabled'>,
    Flag<typeof toggleGroupParts, 'Root', 'disabled'>
  >(undefined, { transform: toBoolean });
  /** Default `'horizontal'`. */
  readonly orientation = input<Option<typeof toggleGroupParts, 'Root', 'orientation'>>();
  /** Wrap at the ends. Default: yes. */
  readonly loop = input<Option<typeof toggleGroupParts, 'Root', 'loop'>, Flag<typeof toggleGroupParts, 'Root', 'loop'>>(
    undefined,
    { transform: toBoolean },
  );
  readonly value = input<Option<typeof toggleGroupParts, 'Root', 'value'>>();
}

@Directive({
  selector: '[bsToggleGroupItem]',
})
export class ToggleGroupItem extends Piece {
  protected readonly $of = [toggleGroupParts, 'Item'] as const;
  readonly value = input.required<Option<typeof toggleGroupParts, 'Item', 'value'>>();
  readonly disabled = input<
    Option<typeof toggleGroupParts, 'Item', 'disabled'>,
    Flag<typeof toggleGroupParts, 'Item', 'disabled'>
  >(undefined, { transform: toBoolean });
}

/** Related toggle buttons. Name the group with `aria-label`. */
export const ToggleGroup = [ToggleGroupRoot, ToggleGroupItem] as const;
