# NavigationMenu

The links at the top of a website, some of which open a panel with more links. For actions such as Copy and Delete, use a [DropdownMenu](dropdown-menu.md).

```tsx live
import { NavigationMenu } from '@brishstack/primitives/navigation-menu';

export default () => (
  <NavigationMenu.Root aria-label="Tea house">
    <NavigationMenu.List class="flex items-center gap-4">
      <NavigationMenu.Item value="shop" class="relative">
        <NavigationMenu.Trigger class="btn">Shop</NavigationMenu.Trigger>
        <NavigationMenu.Content class="card absolute start-0 top-full z-10 w-max gap-2 p-4">
          <NavigationMenu.Link href="#black">Black tea</NavigationMenu.Link>
          <NavigationMenu.Link href="#green">Green tea</NavigationMenu.Link>
        </NavigationMenu.Content>
      </NavigationMenu.Item>
      <NavigationMenu.Item>
        <NavigationMenu.Link
          href="#journal"
          active
          class="aria-[current=page]:font-semibold"
        >
          Journal
        </NavigationMenu.Link>
      </NavigationMenu.Item>
    </NavigationMenu.List>
  </NavigationMenu.Root>
);
```

The classes are only an example: the parts have no styles of their own.

These are disclosure buttons and links, not an application menu: Tab moves between them, Enter or Space opens a panel, Escape closes it. A mouse opens a panel by hovering. `value` and `onValueChange` hold which panel is open, by the `value` of its item, and `defaultValue` says which is open at the start; `''` is none. `createNavigationMenu()` is that without the parts.

## Keys

| Key | Does |
| --- | --- |
| Tab | moves between buttons and links |
| Enter, Space | opens or closes a panel |
| Escape | closes the panel |
