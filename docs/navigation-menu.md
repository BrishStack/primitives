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

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `NavigationMenu.Root` | `nav` | Knows which panel is open. Give it a name with `aria-label`. |
| `NavigationMenu.List` | `ul` | The row of links and buttons. |
| `NavigationMenu.Item` | `li` | One place in the row: a link, or a button with its panel. |
| `NavigationMenu.Trigger` | `button` | A button that shows a panel of links. |
| `NavigationMenu.Content` | `div` | The panel. |
| `NavigationMenu.Link` | `a` | A link, in the row or in a panel. |

## Options

### NavigationMenu.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` |  | Which panel is open, `''` for none, when you keep it. |
| `defaultValue` | `string` | none | Which panel is open at first. |
| `onValueChange` | `(value) => void` |  | Runs with the open panel, `''` when all are closed. |

### NavigationMenu.Item

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | made for you | Its own name in the menu. You need one only when you keep what is open. |

### NavigationMenu.Link

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `active` | `boolean` | `false` | This is the page you are on. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `NavigationMenu.Trigger` | `data-state` (`open`, `closed`) | `aria-expanded`, `aria-controls` |
| `NavigationMenu.Content` |  | `aria-labelledby` |
| `NavigationMenu.Link` |  | `aria-current="page"` |
