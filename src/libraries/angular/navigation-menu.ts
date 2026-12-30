// Written by `npm run angular`, from `src/components/navigation-menu`.
import { Directive, input, output } from '@angular/core';
import { navigationMenuParts } from '../../components/navigation-menu/describe.js';
import { type Flag, Leaving, type Option, Piece, type Told, provides, toBoolean } from './make.js';

@Directive({
  selector: '[bsNavigationMenu]',
  providers: provides(() => NavigationMenuRoot, 'NavigationMenu'),
})
export class NavigationMenuRoot extends Piece {
  protected readonly $of = [navigationMenuParts, 'Root'] as const;
  readonly defaultValue = input<Option<typeof navigationMenuParts, 'Root', 'defaultValue'>>();
  /** `''` when everything is closed. */
  readonly valueChange = output<Told<typeof navigationMenuParts, 'Root', 'onValueChange'>>();
  /** The open panel, when you own it. `''` is none. */
  readonly value = input<Option<typeof navigationMenuParts, 'Root', 'value'>>();
}

@Directive({
  selector: '[bsNavigationMenuList]',
})
export class NavigationMenuList extends Piece {
  protected readonly $of = [navigationMenuParts, 'List'] as const;
}

@Directive({
  selector: '[bsNavigationMenuItem]',
  providers: provides(() => NavigationMenuItem, 'NavigationMenu'),
})
export class NavigationMenuItem extends Piece {
  protected readonly $of = [navigationMenuParts, 'Item'] as const;
  readonly value = input<Option<typeof navigationMenuParts, 'Item', 'value'>>();
}

/** A button that shows a panel of links. */
@Directive({
  selector: '[bsNavigationMenuTrigger]',
})
export class NavigationMenuTrigger extends Piece {
  protected readonly $of = [navigationMenuParts, 'Trigger'] as const;
}

@Directive({
  selector: '[bsNavigationMenuContent]',
})
export class NavigationMenuContent extends Leaving {
  protected readonly $of = [navigationMenuParts, 'Content'] as const;
}

@Directive({
  selector: '[bsNavigationMenuLink]',
})
export class NavigationMenuLink extends Piece {
  protected readonly $of = [navigationMenuParts, 'Link'] as const;
  /** It leads to the page that is open. */
  readonly active = input<
    Option<typeof navigationMenuParts, 'Link', 'active'>,
    Flag<typeof navigationMenuParts, 'Link', 'active'>
  >(undefined, { transform: toBoolean });
}

/** Site navigation with panels of links. It is a list of links and disclosure buttons, not an application menu. */
export const NavigationMenu = [
  NavigationMenuRoot,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
] as const;
