// Written by `npm run angular`, from `src/components/tags-input`.
import { Component, Directive, input, output } from '@angular/core';
import { tagsInputParts } from '../../components/tags-input/describe.js';
import {
  type Digits,
  Filled,
  type Flag,
  INSIDE,
  Leaving,
  type Option,
  PARTS_OF_INNER,
  Piece,
  type Told,
  provides,
  toBoolean,
  toNumber,
} from './make.js';

@Component({
  selector: '[bsTagsInput]',
  template: INSIDE,
  imports: [PARTS_OF_INNER],
  providers: provides(() => TagsInputRoot, 'TagsInput'),
})
export class TagsInputRoot extends Filled {
  protected readonly $of = [tagsInputParts, 'Root'] as const;
  readonly defaultValue = input<Option<typeof tagsInputParts, 'Root', 'defaultValue'>>();
  readonly valueChange = output<Told<typeof tagsInputParts, 'Root', 'onValueChange'>>();
  /** Typing or pasting this ends a tag. Default `','`. */
  readonly delimiter = input<Option<typeof tagsInputParts, 'Root', 'delimiter'>>();
  readonly disabled = input<
    Option<typeof tagsInputParts, 'Root', 'disabled'>,
    Flag<typeof tagsInputParts, 'Root', 'disabled'>
  >(undefined, { transform: toBoolean });
  /** The accessible name of each remove button. */
  readonly labels = input<Option<typeof tagsInputParts, 'Root', 'labels'>>();
  readonly value = input<Option<typeof tagsInputParts, 'Root', 'value'>>();
  /** The most tags. */
  readonly max = input<Option<typeof tagsInputParts, 'Root', 'max'>, Digits<typeof tagsInputParts, 'Root', 'max'>>(
    undefined,
    { transform: toNumber },
  );
  readonly name = input<Option<typeof tagsInputParts, 'Root', 'name'>>();
  /** With a name: the form is not sent while there is no tag. */
  readonly required = input<
    Option<typeof tagsInputParts, 'Root', 'required'>,
    Flag<typeof tagsInputParts, 'Root', 'required'>
  >(undefined, { transform: toBoolean });
}

/** The tags, one item for each value. */
@Directive({
  selector: '[bsTagsInputList]',
})
export class TagsInputList extends Leaving {
  protected readonly $of = [tagsInputParts, 'List'] as const;
}

@Directive({
  selector: '[bsTagsInputItem]',
  providers: provides(() => TagsInputItem, 'TagsInput'),
})
export class TagsInputItem extends Piece {
  protected readonly $of = [tagsInputParts, 'Item'] as const;
  readonly value = input.required<Option<typeof tagsInputParts, 'Item', 'value'>>();
}

@Directive({
  selector: '[bsTagsInputRemove]',
})
export class TagsInputRemove extends Piece {
  protected readonly $of = [tagsInputParts, 'Remove'] as const;
}

/** Where tags are typed. Name it with `aria-label` or a label. */
@Directive({
  selector: '[bsTagsInputInput]',
})
export class TagsInputInput extends Piece {
  protected readonly $of = [tagsInputParts, 'Input'] as const;
}

/** A list of short values typed one after another. */
export const TagsInput = [TagsInputRoot, TagsInputList, TagsInputItem, TagsInputRemove, TagsInputInput] as const;
