// Written by `npm run angular`, from `src/components/dropdown-menu`.
import { Directive, input, output } from '@angular/core';
import { dropdownMenuParts } from '../../components/dropdown-menu/describe.js';
import {
  type Digits,
  type Flag,
  Leaving,
  type Option,
  Piece,
  type Told,
  provides,
  toBoolean,
  toNumber,
} from './make.js';

@Directive({
  selector: '[bsDropdownMenu]',
  providers: provides(() => DropdownMenuRoot, 'Menu'),
})
export class DropdownMenuRoot extends Piece {
  protected readonly $of = [dropdownMenuParts, 'Root'] as const;
  readonly open = input<
    Option<typeof dropdownMenuParts, 'Root', 'open'>,
    Flag<typeof dropdownMenuParts, 'Root', 'open'>
  >(undefined, { transform: toBoolean });
  readonly defaultOpen = input<
    Option<typeof dropdownMenuParts, 'Root', 'defaultOpen'>,
    Flag<typeof dropdownMenuParts, 'Root', 'defaultOpen'>
  >(undefined, { transform: toBoolean });
  readonly openChange = output<Told<typeof dropdownMenuParts, 'Root', 'onOpenChange'>>();
  readonly placement = input<Option<typeof dropdownMenuParts, 'Root', 'placement'>>();
  /** The gap between the button and the menu, in px. */
  readonly offset = input<
    Option<typeof dropdownMenuParts, 'Root', 'offset'>,
    Digits<typeof dropdownMenuParts, 'Root', 'offset'>
  >(undefined, { transform: toNumber });
}

@Directive({
  selector: '[bsDropdownMenuTrigger]',
})
export class DropdownMenuTrigger extends Piece {
  protected readonly $of = [dropdownMenuParts, 'Trigger'] as const;
}

/** The menu panel, in the page body while open. */
@Directive({
  selector: '[bsDropdownMenuContent]',
})
export class DropdownMenuContent extends Leaving {
  protected readonly $of = [dropdownMenuParts, 'Content'] as const;
}

@Directive({
  selector: '[bsDropdownMenuItem]',
})
export class DropdownMenuItem extends Piece {
  protected readonly $of = [dropdownMenuParts, 'Item'] as const;
  readonly disabled = input<
    Option<typeof dropdownMenuParts, 'Item', 'disabled'>,
    Flag<typeof dropdownMenuParts, 'Item', 'disabled'>
  >(undefined, { transform: toBoolean });
  /** Chosen, by click or keyboard. `event.preventDefault()` keeps the menu open. */
  readonly select = output<Told<typeof dropdownMenuParts, 'Item', 'onSelect'>>();
}

@Directive({
  selector: '[bsDropdownMenuCheckboxItem]',
})
export class DropdownMenuCheckboxItem extends Piece {
  protected readonly $of = [dropdownMenuParts, 'CheckboxItem'] as const;
  readonly disabled = input<
    Option<typeof dropdownMenuParts, 'CheckboxItem', 'disabled'>,
    Flag<typeof dropdownMenuParts, 'CheckboxItem', 'disabled'>
  >(undefined, { transform: toBoolean });
  /** Chosen, by click or keyboard. `event.preventDefault()` keeps the menu open. */
  readonly select = output<Told<typeof dropdownMenuParts, 'CheckboxItem', 'onSelect'>>();
  readonly checked = input<
    Option<typeof dropdownMenuParts, 'CheckboxItem', 'checked'>,
    Flag<typeof dropdownMenuParts, 'CheckboxItem', 'checked'>
  >(undefined, { transform: toBoolean });
  readonly checkedChange = output<Told<typeof dropdownMenuParts, 'CheckboxItem', 'onCheckedChange'>>();
}

@Directive({
  selector: '[bsDropdownMenuRadioGroup]',
  providers: provides(() => DropdownMenuRadioGroup, 'Menu'),
})
export class DropdownMenuRadioGroup extends Piece {
  protected readonly $of = [dropdownMenuParts, 'RadioGroup'] as const;
  readonly value = input<Option<typeof dropdownMenuParts, 'RadioGroup', 'value'>>();
  readonly valueChange = output<Told<typeof dropdownMenuParts, 'RadioGroup', 'onValueChange'>>();
}

@Directive({
  selector: '[bsDropdownMenuRadioItem]',
})
export class DropdownMenuRadioItem extends Piece {
  protected readonly $of = [dropdownMenuParts, 'RadioItem'] as const;
  readonly disabled = input<
    Option<typeof dropdownMenuParts, 'RadioItem', 'disabled'>,
    Flag<typeof dropdownMenuParts, 'RadioItem', 'disabled'>
  >(undefined, { transform: toBoolean });
  /** Chosen, by click or keyboard. `event.preventDefault()` keeps the menu open. */
  readonly select = output<Told<typeof dropdownMenuParts, 'RadioItem', 'onSelect'>>();
  readonly value = input.required<Option<typeof dropdownMenuParts, 'RadioItem', 'value'>>();
}

@Directive({
  selector: '[bsDropdownMenuGroup]',
})
export class DropdownMenuGroup extends Piece {
  protected readonly $of = [dropdownMenuParts, 'Group'] as const;
}

@Directive({
  selector: '[bsDropdownMenuLabel]',
})
export class DropdownMenuLabel extends Piece {
  protected readonly $of = [dropdownMenuParts, 'Label'] as const;
}

@Directive({
  selector: '[bsDropdownMenuSeparator]',
})
export class DropdownMenuSeparator extends Piece {
  protected readonly $of = [dropdownMenuParts, 'Separator'] as const;
}

/** A menu in a menu: its `SubTrigger` and its `SubContent`. */
@Directive({
  selector: '[bsDropdownMenuSub]',
  providers: provides(() => DropdownMenuSub, 'Menu'),
})
export class DropdownMenuSub extends Piece {
  protected readonly $of = [dropdownMenuParts, 'Sub'] as const;
}

@Directive({
  selector: '[bsDropdownMenuSubTrigger]',
})
export class DropdownMenuSubTrigger extends Piece {
  protected readonly $of = [dropdownMenuParts, 'SubTrigger'] as const;
  readonly disabled = input<
    Option<typeof dropdownMenuParts, 'SubTrigger', 'disabled'>,
    Flag<typeof dropdownMenuParts, 'SubTrigger', 'disabled'>
  >(undefined, { transform: toBoolean });
}

/** The menu panel, in the page body while open. */
@Directive({
  selector: '[bsDropdownMenuSubContent]',
})
export class DropdownMenuSubContent extends Leaving {
  protected readonly $of = [dropdownMenuParts, 'SubContent'] as const;
}

/** A button that opens a menu of actions. */
export const DropdownMenu = [
  DropdownMenuRoot,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
] as const;
