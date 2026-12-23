# @brishstack/primitives

Unstyled, accessible component behaviour for the BrishStack stack: focus, keyboard, ARIA, positioning and dismissal. No styles, no runtime dependencies.

## Status

Under construction, and **not released**. Milestones 1 and 2 are done: the shared internals, the overlay components and the simple widgets below. More components follow (see the roadmap in the design).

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
