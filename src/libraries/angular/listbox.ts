// Written by `npm run angular`, from `src/components/listbox`.
import { Component, Directive, input, output } from '@angular/core';
import { listboxParts } from '../../components/listbox/describe.js';
import {
  Filled,
  type Flag,
  INSIDE,
  type Option,
  PARTS_OF_INNER,
  Piece,
  type Told,
  provides,
  toBoolean,
} from './make.js';

@Component({
  selector: '[bsListbox]',
  template: INSIDE,
  imports: [PARTS_OF_INNER],
  providers: provides(() => ListboxRoot, 'Listbox'),
})
export class ListboxRoot extends Filled {
  protected readonly $of = [listboxParts, 'Root'] as const;
  /** `'single'` (default) or `'multiple'`. */
  readonly type = input<Option<typeof listboxParts, 'Root', 'type'>>();
  readonly value = input<Option<typeof listboxParts, 'Root', 'value'>>();
  readonly defaultValue = input<Option<typeof listboxParts, 'Root', 'defaultValue'>>();
  readonly valueChange = output<Told<typeof listboxParts, 'Root', 'onValueChange'>>();
  readonly disabled = input<
    Option<typeof listboxParts, 'Root', 'disabled'>,
    Flag<typeof listboxParts, 'Root', 'disabled'>
  >(undefined, { transform: toBoolean });
  readonly name = input<Option<typeof listboxParts, 'Root', 'name'>>();
}

@Directive({
  selector: '[bsListboxItem]',
})
export class ListboxItem extends Piece {
  protected readonly $of = [listboxParts, 'Item'] as const;
  readonly value = input.required<Option<typeof listboxParts, 'Item', 'value'>>();
  readonly disabled = input<
    Option<typeof listboxParts, 'Item', 'disabled'>,
    Flag<typeof listboxParts, 'Item', 'disabled'>
  >(undefined, { transform: toBoolean });
}

/** A list to choose from, one or many. Name it with `aria-label`. */
export const Listbox = [ListboxRoot, ListboxItem] as const;
