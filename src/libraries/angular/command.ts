// Written by `npm run angular`, from `src/components/command`.
import { Component, Directive, input, output } from '@angular/core';
import { commandParts } from '../../components/command/describe.js';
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

@Directive({
  selector: '[bsCommand]',
  providers: provides(() => CommandRoot, 'Command'),
})
export class CommandRoot extends Piece {
  protected readonly $of = [commandParts, 'Root'] as const;
  /** Whether an item shows for what is typed. By default: its text, value or keywords contain it. */
  readonly filter = input<Option<typeof commandParts, 'Root', 'filter'>>();
  /** The accessible name of the input and of the list. */
  readonly label = input.required<Option<typeof commandParts, 'Root', 'label'>>();
}

@Directive({
  selector: '[bsCommandInput]',
})
export class CommandInput extends Piece {
  protected readonly $of = [commandParts, 'Input'] as const;
}

@Directive({
  selector: '[bsCommandList]',
})
export class CommandList extends Piece {
  protected readonly $of = [commandParts, 'List'] as const;
}

@Directive({
  selector: '[bsCommandItem]',
})
export class CommandItem extends Piece {
  protected readonly $of = [commandParts, 'Item'] as const;
  readonly value = input.required<Option<typeof commandParts, 'Item', 'value'>>();
  /** Other words that find it, such as `["mail"]` for "Message". */
  readonly keywords = input<Option<typeof commandParts, 'Item', 'keywords'>>();
  readonly disabled = input<
    Option<typeof commandParts, 'Item', 'disabled'>,
    Flag<typeof commandParts, 'Item', 'disabled'>
  >(undefined, { transform: toBoolean });
  readonly select = output<Told<typeof commandParts, 'Item', 'onSelect'>>();
}

/** Items under a heading; hidden when none of them match. */
@Component({
  selector: '[bsCommandGroup]',
  template: INSIDE,
  imports: [PARTS_OF_INNER],
  providers: provides(() => CommandGroup, 'Command'),
})
export class CommandGroup extends Filled {
  protected readonly $of = [commandParts, 'Group'] as const;
  readonly heading = input.required<Option<typeof commandParts, 'Group', 'heading'>>();
}

/** Shown, and read out, when nothing matches. Put it beside `List`, not inside it. */
@Component({
  selector: '[bsCommandEmpty]',
  template: INSIDE,
  imports: [PARTS_OF_INNER],
})
export class CommandEmpty extends Filled {
  protected readonly $of = [commandParts, 'Empty'] as const;
}

/** A command palette's list. Put it in a `Dialog` to open it over the page. */
export const Command = [CommandRoot, CommandInput, CommandList, CommandItem, CommandGroup, CommandEmpty] as const;
