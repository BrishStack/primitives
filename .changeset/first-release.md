---
'@brishstack/primitives': minor
---

First release: unstyled, accessible component behaviour for BrishStack and other libraries. Starts with the shared internals (ids, controlled and uncontrolled state, layers, focus, scroll lock, presence, positioning) and the overlay components Dialog, AlertDialog, Popover and Tooltip.

For any library: `@brishstack/primitives/core` has the behaviour alone and needs `@brishstack/signals` only, and `/react`, `/preact`, `/vue`, `/solid`, `/svelte` and `/angular` have every component as ready parts for React 19, Preact 11, Vue 3.5, Solid 2, Svelte 5 and Angular 22. All take over the HTML of a server.

The components for BrishStack can be drawn on a server too.
