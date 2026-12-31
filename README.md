# @brishstack/primitives

Unstyled, accessible component behaviour for BrishStack, React, Preact, Vue, Solid, Svelte and Angular, or any page: focus, keyboard, ARIA, positioning and dismissal. No styles.

## Status

The first release is `0.1.0`, with all components below. Until `1.0.0`, a minor release may change the API. Screen readers and real touch devices have not been tried yet.

| For | Import from | Guide |
| --- | --- | --- |
| BrishStack | the entry of each component, below | [docs](docs) |
| React 19 | `@brishstack/primitives/react` | [docs/react.md](docs/react.md) |
| Preact 11 | `@brishstack/primitives/preact` | [docs/preact.md](docs/preact.md) |
| Vue 3.5 | `@brishstack/primitives/vue` | [docs/vue.md](docs/vue.md) |
| Solid 2 | `@brishstack/primitives/solid` | [docs/solid.md](docs/solid.md) |
| Svelte 5.29 | `@brishstack/primitives/svelte` | [docs/svelte.md](docs/svelte.md) |
| Angular 22 | `@brishstack/primitives/angular` | [docs/angular.md](docs/angular.md) |
| anything else | `@brishstack/primitives/core` | [docs/any-library.md](docs/any-library.md) |

All of them have every component:

| Component | Entry | Guide |
| --- | --- | --- |
| Dialog | `@brishstack/primitives/dialog` | [docs/dialog.md](docs/dialog.md) |
| AlertDialog | `@brishstack/primitives/alert-dialog` | [docs/alert-dialog.md](docs/alert-dialog.md) |
| Popover | `@brishstack/primitives/popover` | [docs/popover.md](docs/popover.md) |
| Tooltip | `@brishstack/primitives/tooltip` | [docs/tooltip.md](docs/tooltip.md) |
| VisuallyHidden | `@brishstack/primitives/visually-hidden` | [docs/visually-hidden.md](docs/visually-hidden.md) |
| Separator | `@brishstack/primitives/separator` | [docs/separator.md](docs/separator.md) |
| Label | `@brishstack/primitives/label` | [docs/label.md](docs/label.md) |
| Progress | `@brishstack/primitives/progress` | [docs/progress.md](docs/progress.md) |
| Toggle | `@brishstack/primitives/toggle` | [docs/toggle.md](docs/toggle.md) |
| Switch | `@brishstack/primitives/switch` | [docs/switch.md](docs/switch.md) |
| Checkbox | `@brishstack/primitives/checkbox` | [docs/checkbox.md](docs/checkbox.md) |
| Collapsible | `@brishstack/primitives/collapsible` | [docs/collapsible.md](docs/collapsible.md) |
| Accordion | `@brishstack/primitives/accordion` | [docs/accordion.md](docs/accordion.md) |
| Tabs | `@brishstack/primitives/tabs` | [docs/tabs.md](docs/tabs.md) |
| ToggleGroup | `@brishstack/primitives/toggle-group` | [docs/toggle-group.md](docs/toggle-group.md) |
| RadioGroup | `@brishstack/primitives/radio-group` | [docs/radio-group.md](docs/radio-group.md) |
| Slider | `@brishstack/primitives/slider` | [docs/slider.md](docs/slider.md) |
| Field | `@brishstack/primitives/field` | [docs/field.md](docs/field.md) |
| NumberInput | `@brishstack/primitives/number-input` | [docs/number-input.md](docs/number-input.md) |
| PinInput | `@brishstack/primitives/pin-input` | [docs/pin-input.md](docs/pin-input.md) |
| TagsInput | `@brishstack/primitives/tags-input` | [docs/tags-input.md](docs/tags-input.md) |
| Listbox | `@brishstack/primitives/listbox` | [docs/listbox.md](docs/listbox.md) |
| Select | `@brishstack/primitives/select` | [docs/select.md](docs/select.md) |
| Combobox | `@brishstack/primitives/combobox` | [docs/combobox.md](docs/combobox.md) |
| DropdownMenu | `@brishstack/primitives/dropdown-menu` | [docs/dropdown-menu.md](docs/dropdown-menu.md) |
| ContextMenu | `@brishstack/primitives/context-menu` | [docs/context-menu.md](docs/context-menu.md) |
| Menubar | `@brishstack/primitives/menubar` | [docs/menubar.md](docs/menubar.md) |
| Avatar | `@brishstack/primitives/avatar` | [docs/avatar.md](docs/avatar.md) |
| AspectRatio | `@brishstack/primitives/aspect-ratio` | [docs/aspect-ratio.md](docs/aspect-ratio.md) |
| Pagination | `@brishstack/primitives/pagination` | [docs/pagination.md](docs/pagination.md) |
| Toolbar | `@brishstack/primitives/toolbar` | [docs/toolbar.md](docs/toolbar.md) |
| HoverCard | `@brishstack/primitives/hover-card` | [docs/hover-card.md](docs/hover-card.md) |
| Toast | `@brishstack/primitives/toast` | [docs/toast.md](docs/toast.md) |
| NavigationMenu | `@brishstack/primitives/navigation-menu` | [docs/navigation-menu.md](docs/navigation-menu.md) |
| TreeView | `@brishstack/primitives/tree-view` | [docs/tree-view.md](docs/tree-view.md) |
| ScrollArea | `@brishstack/primitives/scroll-area` | [docs/scroll-area.md](docs/scroll-area.md) |
| Splitter | `@brishstack/primitives/splitter` | [docs/splitter.md](docs/splitter.md) |
| Calendar | `@brishstack/primitives/calendar` | [docs/calendar.md](docs/calendar.md) |
| DateField | `@brishstack/primitives/date-field` | [docs/date-field.md](docs/date-field.md) |
| TimeField | `@brishstack/primitives/time-field` | [docs/time-field.md](docs/time-field.md) |
| DatePicker | `@brishstack/primitives/date-picker` | [docs/date-picker.md](docs/date-picker.md) |
| ColorPicker | `@brishstack/primitives/color-picker` | [docs/color-picker.md](docs/color-picker.md) |
| Command | `@brishstack/primitives/command` | [docs/command.md](docs/command.md) |
| VirtualList | `@brishstack/primitives/virtual-list` | [docs/virtual-list.md](docs/virtual-list.md) |
| Carousel | `@brishstack/primitives/carousel` | [docs/carousel.md](docs/carousel.md) |

Public utilities: [`FocusScope`](docs/focus-scope.md) (`/focus-scope`), [`Presence`](docs/presence.md) (`/presence`), [`Portal`](docs/portal.md) (`/portal`), and [`DirectionProvider`](docs/direction.md) (`/direction`). `/internal` holds the shared building blocks and is **not** public API.

## Install

```sh
npm install @brishstack/primitives
```

That is all, whatever your framework is. For BrishStack: it brings `@brishstack/js`, `@brishstack/signals` and `@brishstack/web` along. pnpm and Yarn want those named that your own code imports. The components use JSX internally and are published compiled; your own JSX needs `@brishstack/compiler`.

## How the parts work

Each component comes as parts you compose (`Dialog.Root`, `Dialog.Trigger`, ...), and each one with state also as a function (`createDialog()`, `createSelect()`, ...) for your own markup. The function gives the state, and the props for each part. Separator, Label, VisuallyHidden, AspectRatio and ScrollArea have no state and no function. Every part accepts `as` (another tag or component) and `render` (a function that receives the props). Your handlers run first; `event.preventDefault()` skips the built-in behaviour. Style with the `data-*` attributes each part sets.

## Help and versions

- [Help and feedback](https://github.com/BrishStack/.github/blob/main/SUPPORT.md): tell us how it went, also when nothing broke
- [Versions](https://github.com/BrishStack/.github/blob/main/VERSIONING.md), [compatibility](https://github.com/BrishStack/.github/blob/main/COMPATIBILITY.md) and the [roadmap](https://github.com/BrishStack/.github/blob/main/ROADMAP.md)
- [Security](https://github.com/BrishStack/.github/blob/main/SECURITY.md): report a problem in private
- [Contributing](https://github.com/BrishStack/.github/blob/main/CONTRIBUTING.md) and [who decides](https://github.com/BrishStack/.github/blob/main/GOVERNANCE.md)

## Licence

[MIT](LICENSE)
