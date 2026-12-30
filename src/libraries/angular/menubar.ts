// Written by `npm run angular`, from `src/components/menubar`.
import { Directive, input, output } from '@angular/core';
import { menubarParts } from '../../components/menubar/describe.js';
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
  selector: '[bsMenubar]',
  providers: provides(() => MenubarRoot, 'Menu'),
})
export class MenubarRoot extends Piece {
  protected readonly $of = [menubarParts, 'Root'] as const;
}

/** One menu of the bar: its `Trigger` and `Content`. `offset` is the gap between them, in px. */
@Directive({
  selector: '[bsMenubarMenu]',
  providers: provides(() => MenubarMenu, 'Menu'),
})
export class MenubarMenu extends Piece {
  protected readonly $of = [menubarParts, 'Menu'] as const;
  readonly value = input.required<Option<typeof menubarParts, 'Menu', 'value'>>();
  readonly offset = input<Option<typeof menubarParts, 'Menu', 'offset'>, Digits<typeof menubarParts, 'Menu', 'offset'>>(
    undefined,
    { transform: toNumber },
  );
}

@Directive({
  selector: '[bsMenubarTrigger]',
})
export class MenubarTrigger extends Piece {
  protected readonly $of = [menubarParts, 'Trigger'] as const;
}

/** The menu panel, in the page body while open. */
@Directive({
  selector: '[bsMenubarContent]',
})
export class MenubarContent extends Leaving {
  protected readonly $of = [menubarParts, 'Content'] as const;
}

@Directive({
  selector: '[bsMenubarItem]',
})
export class MenubarItem extends Piece {
  protected readonly $of = [menubarParts, 'Item'] as const;
  readonly disabled = input<
    Option<typeof menubarParts, 'Item', 'disabled'>,
    Flag<typeof menubarParts, 'Item', 'disabled'>
  >(undefined, { transform: toBoolean });
  /** Chosen, by click or keyboard. `event.preventDefault()` keeps the menu open. */
  readonly select = output<Told<typeof menubarParts, 'Item', 'onSelect'>>();
}

@Directive({
  selector: '[bsMenubarCheckboxItem]',
})
export class MenubarCheckboxItem extends Piece {
  protected readonly $of = [menubarParts, 'CheckboxItem'] as const;
  readonly disabled = input<
    Option<typeof menubarParts, 'CheckboxItem', 'disabled'>,
    Flag<typeof menubarParts, 'CheckboxItem', 'disabled'>
  >(undefined, { transform: toBoolean });
  /** Chosen, by click or keyboard. `event.preventDefault()` keeps the menu open. */
  readonly select = output<Told<typeof menubarParts, 'CheckboxItem', 'onSelect'>>();
  readonly checked = input<
    Option<typeof menubarParts, 'CheckboxItem', 'checked'>,
    Flag<typeof menubarParts, 'CheckboxItem', 'checked'>
  >(undefined, { transform: toBoolean });
  readonly checkedChange = output<Told<typeof menubarParts, 'CheckboxItem', 'onCheckedChange'>>();
}

@Directive({
  selector: '[bsMenubarRadioGroup]',
  providers: provides(() => MenubarRadioGroup, 'Menu'),
})
export class MenubarRadioGroup extends Piece {
  protected readonly $of = [menubarParts, 'RadioGroup'] as const;
  readonly value = input<Option<typeof menubarParts, 'RadioGroup', 'value'>>();
  readonly valueChange = output<Told<typeof menubarParts, 'RadioGroup', 'onValueChange'>>();
}

@Directive({
  selector: '[bsMenubarRadioItem]',
})
export class MenubarRadioItem extends Piece {
  protected readonly $of = [menubarParts, 'RadioItem'] as const;
  readonly disabled = input<
    Option<typeof menubarParts, 'RadioItem', 'disabled'>,
    Flag<typeof menubarParts, 'RadioItem', 'disabled'>
  >(undefined, { transform: toBoolean });
  /** Chosen, by click or keyboard. `event.preventDefault()` keeps the menu open. */
  readonly select = output<Told<typeof menubarParts, 'RadioItem', 'onSelect'>>();
  readonly value = input.required<Option<typeof menubarParts, 'RadioItem', 'value'>>();
}

@Directive({
  selector: '[bsMenubarGroup]',
})
export class MenubarGroup extends Piece {
  protected readonly $of = [menubarParts, 'Group'] as const;
}

@Directive({
  selector: '[bsMenubarLabel]',
})
export class MenubarLabel extends Piece {
  protected readonly $of = [menubarParts, 'Label'] as const;
}

@Directive({
  selector: '[bsMenubarSeparator]',
})
export class MenubarSeparator extends Piece {
  protected readonly $of = [menubarParts, 'Separator'] as const;
}

/** A menu in a menu: its `SubTrigger` and its `SubContent`. */
@Directive({
  selector: '[bsMenubarSub]',
  providers: provides(() => MenubarSub, 'Menu'),
})
export class MenubarSub extends Piece {
  protected readonly $of = [menubarParts, 'Sub'] as const;
}

@Directive({
  selector: '[bsMenubarSubTrigger]',
})
export class MenubarSubTrigger extends Piece {
  protected readonly $of = [menubarParts, 'SubTrigger'] as const;
  readonly disabled = input<
    Option<typeof menubarParts, 'SubTrigger', 'disabled'>,
    Flag<typeof menubarParts, 'SubTrigger', 'disabled'>
  >(undefined, { transform: toBoolean });
}

/** The menu panel, in the page body while open. */
@Directive({
  selector: '[bsMenubarSubContent]',
})
export class MenubarSubContent extends Leaving {
  protected readonly $of = [menubarParts, 'SubContent'] as const;
}

/** A row of menus, as an application's menu bar. Name `Root` with `aria-label`. */
export const Menubar = [
  MenubarRoot,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarItem,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarGroup,
  MenubarLabel,
  MenubarSeparator,
  MenubarSub,
  MenubarSubTrigger,
  MenubarSubContent,
] as const;
