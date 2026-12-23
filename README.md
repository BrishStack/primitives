# @brishstack/primitives

Unstyled, accessible component behaviour for the BrishStack stack: focus, keyboard, ARIA, positioning and dismissal. No styles, no runtime dependencies.

## Status

Under construction, and **not released**. Milestones 1 to 3 are done: the shared internals, overlays, simple widgets, form pieces, selection and menus below. More components follow (see the roadmap in the design).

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

Public utilities: `FocusScope` (`/focus-scope`), `Presence` (`/presence`), `Portal` (`/portal`). `/internal` holds the shared building blocks and is **not** public API.

## Install

```sh
npm install @brishstack/primitives @brishstack/js @brishstack/web @brishstack/signals
```

`@brishstack/js`, `@brishstack/web` and `@brishstack/signals` are peer dependencies, so an application holds exactly one copy of the reactive engine. The components use JSX internally and are published compiled; your own JSX needs `@brishstack/compiler`.

## How the parts work

Each component comes as parts you compose (`Dialog.Root`, `Dialog.Trigger`, ...) and as a function (`createDialog()`) that returns the state and the props for each part. Every part accepts `as` (another tag or component) and `render` (a function that receives the props). Your handlers run first; `event.preventDefault()` skips the built-in behaviour. Style with the `data-*` attributes each part sets.

## Licence

[MIT](LICENSE)
