// Written by `npm run angular`, from `src/components/context-menu`.
import { Directive, input, output } from '@angular/core';
import { contextMenuParts } from '../../components/context-menu/describe.js';
import { type Flag, Leaving, type Option, Piece, type Told, provides, toBoolean } from './make.js';

@Directive({
  selector: '[bsContextMenu]',
  providers: provides(() => ContextMenuRoot, 'Menu'),
})
export class ContextMenuRoot extends Piece {
  protected readonly $of = [contextMenuParts, 'Root'] as const;
  readonly open = input<Option<typeof contextMenuParts, 'Root', 'open'>, Flag<typeof contextMenuParts, 'Root', 'open'>>(
    undefined,
    { transform: toBoolean },
  );
  readonly openChange = output<Told<typeof contextMenuParts, 'Root', 'onOpenChange'>>();
}

/** The area that has the menu: right-click, Shift+F10, the menu key or a long touch opens it. */
@Directive({
  selector: '[bsContextMenuTrigger]',
})
export class ContextMenuTrigger extends Piece {
  protected readonly $of = [contextMenuParts, 'Trigger'] as const;
}

/** The menu panel, in the page body while open. */
@Directive({
  selector: '[bsContextMenuContent]',
})
export class ContextMenuContent extends Leaving {
  protected readonly $of = [contextMenuParts, 'Content'] as const;
}

@Directive({
  selector: '[bsContextMenuItem]',
})
export class ContextMenuItem extends Piece {
  protected readonly $of = [contextMenuParts, 'Item'] as const;
  readonly disabled = input<
    Option<typeof contextMenuParts, 'Item', 'disabled'>,
    Flag<typeof contextMenuParts, 'Item', 'disabled'>
  >(undefined, { transform: toBoolean });
  /** Chosen, by click or keyboard. `event.preventDefault()` keeps the menu open. */
  readonly select = output<Told<typeof contextMenuParts, 'Item', 'onSelect'>>();
}

@Directive({
  selector: '[bsContextMenuCheckboxItem]',
})
export class ContextMenuCheckboxItem extends Piece {
  protected readonly $of = [contextMenuParts, 'CheckboxItem'] as const;
  readonly disabled = input<
    Option<typeof contextMenuParts, 'CheckboxItem', 'disabled'>,
    Flag<typeof contextMenuParts, 'CheckboxItem', 'disabled'>
  >(undefined, { transform: toBoolean });
  /** Chosen, by click or keyboard. `event.preventDefault()` keeps the menu open. */
  readonly select = output<Told<typeof contextMenuParts, 'CheckboxItem', 'onSelect'>>();
  readonly checked = input<
    Option<typeof contextMenuParts, 'CheckboxItem', 'checked'>,
    Flag<typeof contextMenuParts, 'CheckboxItem', 'checked'>
  >(undefined, { transform: toBoolean });
  readonly checkedChange = output<Told<typeof contextMenuParts, 'CheckboxItem', 'onCheckedChange'>>();
}

@Directive({
  selector: '[bsContextMenuRadioGroup]',
  providers: provides(() => ContextMenuRadioGroup, 'Menu'),
})
export class ContextMenuRadioGroup extends Piece {
  protected readonly $of = [contextMenuParts, 'RadioGroup'] as const;
  readonly value = input<Option<typeof contextMenuParts, 'RadioGroup', 'value'>>();
  readonly valueChange = output<Told<typeof contextMenuParts, 'RadioGroup', 'onValueChange'>>();
}

@Directive({
  selector: '[bsContextMenuRadioItem]',
})
export class ContextMenuRadioItem extends Piece {
  protected readonly $of = [contextMenuParts, 'RadioItem'] as const;
  readonly disabled = input<
    Option<typeof contextMenuParts, 'RadioItem', 'disabled'>,
    Flag<typeof contextMenuParts, 'RadioItem', 'disabled'>
  >(undefined, { transform: toBoolean });
  /** Chosen, by click or keyboard. `event.preventDefault()` keeps the menu open. */
  readonly select = output<Told<typeof contextMenuParts, 'RadioItem', 'onSelect'>>();
  readonly value = input.required<Option<typeof contextMenuParts, 'RadioItem', 'value'>>();
}

@Directive({
  selector: '[bsContextMenuGroup]',
})
export class ContextMenuGroup extends Piece {
  protected readonly $of = [contextMenuParts, 'Group'] as const;
}

@Directive({
  selector: '[bsContextMenuLabel]',
})
export class ContextMenuLabel extends Piece {
  protected readonly $of = [contextMenuParts, 'Label'] as const;
}

@Directive({
  selector: '[bsContextMenuSeparator]',
})
export class ContextMenuSeparator extends Piece {
  protected readonly $of = [contextMenuParts, 'Separator'] as const;
}

/** A menu in a menu: its `SubTrigger` and its `SubContent`. */
@Directive({
  selector: '[bsContextMenuSub]',
  providers: provides(() => ContextMenuSub, 'Menu'),
})
export class ContextMenuSub extends Piece {
  protected readonly $of = [contextMenuParts, 'Sub'] as const;
}

@Directive({
  selector: '[bsContextMenuSubTrigger]',
})
export class ContextMenuSubTrigger extends Piece {
  protected readonly $of = [contextMenuParts, 'SubTrigger'] as const;
  readonly disabled = input<
    Option<typeof contextMenuParts, 'SubTrigger', 'disabled'>,
    Flag<typeof contextMenuParts, 'SubTrigger', 'disabled'>
  >(undefined, { transform: toBoolean });
}

/** The menu panel, in the page body while open. */
@Directive({
  selector: '[bsContextMenuSubContent]',
})
export class ContextMenuSubContent extends Leaving {
  protected readonly $of = [contextMenuParts, 'SubContent'] as const;
}

/** A menu opened on an area by right-click or the menu key. Give `Content` an `aria-label`. */
export const ContextMenu = [
  ContextMenuRoot,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuGroup,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuSubContent,
] as const;
