# @brishstack/primitives

Unstyled, accessible component behaviour for the BrishStack stack: focus, keyboard, ARIA, positioning and dismissal. No styles, no runtime dependencies.

## Status

Under construction, and **not released**. Milestone 1 is done: the shared internals and the four overlay components below. More components follow (see the roadmap in the design).

| Component | Entry | Guide |
| --- | --- | --- |
| Dialog | `@brishstack/primitives/dialog` | [docs/dialog.md](docs/dialog.md) |
| AlertDialog | `@brishstack/primitives/alert-dialog` | [docs/alert-dialog.md](docs/alert-dialog.md) |
| Popover | `@brishstack/primitives/popover` | [docs/popover.md](docs/popover.md) |
| Tooltip | `@brishstack/primitives/tooltip` | [docs/tooltip.md](docs/tooltip.md) |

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
