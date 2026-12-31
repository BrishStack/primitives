<img src="https://raw.githubusercontent.com/BrishStack/primitives/main/logo/primitives-icon.svg" alt="" width="72" height="72">

# @brishstack/primitives

Accessible components without a look: the behaviour is done, the design is yours. For React, Preact, Vue, Solid, Svelte, Angular, BrishStack, or any page.

[![npm version](https://img.shields.io/npm/v/@brishstack/primitives)](https://www.npmjs.com/package/@brishstack/primitives)
[![Checks](https://github.com/BrishStack/primitives/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/BrishStack/primitives/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/npm/l/@brishstack/primitives)](https://github.com/BrishStack/primitives/blob/main/LICENSE)

[Documentation](https://primitives.brishstack.com) · [Get started](https://primitives.brishstack.com/docs/start) · [All components](https://primitives.brishstack.com/docs/components)

- **45 components**, from a switch to a date picker, a combobox and a virtual list.
- **The hard parts are done:** focus, keyboard, ARIA, positions, dismissal and right-to-left.
- **The same in six frameworks**, and a core for all others.
- **No styles.** Every part tells its state in `data-*` attributes, for your own CSS or any class library.
- **Forms.** Values are sent with a normal form, and a field ties label, help and error together.

## Install

```sh
npm install @brishstack/primitives
```

| Your app | Import from | Guide |
| --- | --- | --- |
| React 19 | `@brishstack/primitives/react` | [React](https://primitives.brishstack.com/docs/react) |
| Preact 11 | `@brishstack/primitives/preact` | [Preact](https://primitives.brishstack.com/docs/preact) |
| Vue 3.5 | `@brishstack/primitives/vue` | [Vue](https://primitives.brishstack.com/docs/vue) |
| Solid 2 | `@brishstack/primitives/solid` | [Solid](https://primitives.brishstack.com/docs/solid) |
| Svelte 5.29 | `@brishstack/primitives/svelte` | [Svelte](https://primitives.brishstack.com/docs/svelte) |
| Angular 22 | `@brishstack/primitives/angular` | [Angular](https://primitives.brishstack.com/docs/angular) |
| BrishStack | the entry of the component, such as `@brishstack/primitives/dialog` | [Start](https://primitives.brishstack.com/docs/start) |
| anything else | `@brishstack/primitives/core` | [Any library](https://primitives.brishstack.com/docs/any-library) |

## Use

In a BrishStack app:

```tsx
import { Dialog } from '@brishstack/primitives/dialog';

export const Profile = () => (
  <Dialog.Root>
    <Dialog.Trigger>Edit profile</Dialog.Trigger>
    <Dialog.Overlay class="overlay" />
    <Dialog.Content class="window">
      <Dialog.Title>Edit profile</Dialog.Title>
      <Dialog.Description>Changes show on your public page.</Dialog.Description>
      <Dialog.Close>Done</Dialog.Close>
    </Dialog.Content>
  </Dialog.Root>
);
```

The guide of each framework has the same example for it.

## Guides

- [Styling](https://primitives.brishstack.com/docs/styling), [movement](https://primitives.brishstack.com/docs/movement) and [state](https://primitives.brishstack.com/docs/state)
- [Forms](https://primitives.brishstack.com/docs/forms), [languages](https://primitives.brishstack.com/docs/languages) and [every key](https://primitives.brishstack.com/docs/keyboard)
- [Functions for your own markup](https://primitives.brishstack.com/docs/functions), [on a server](https://primitives.brishstack.com/docs/server) and [testing](https://primitives.brishstack.com/docs/testing)
- [When something does not work](https://primitives.brishstack.com/docs/not-working)

Do you want finished components? [`@brishstack/ui`](https://ui.brishstack.com) is made with these.

## Status

Version `0.x`: the API can still change in a minor release, and the [changelog](https://github.com/BrishStack/primitives/blob/main/CHANGELOG.md) says how. Every change is tested in Chromium, Firefox and WebKit. Screen readers and real touch devices have not been tried by hand yet. See [versions](https://github.com/BrishStack/.github/blob/main/VERSIONING.md) and [compatibility](https://github.com/BrishStack/.github/blob/main/COMPATIBILITY.md).

## Help and contributing

- Questions, problems and ideas: [how to get help](https://github.com/BrishStack/.github/blob/main/SUPPORT.md)
- Security problems: [report them in private](https://github.com/BrishStack/.github/blob/main/SECURITY.md)
- Changes: [how to contribute](https://github.com/BrishStack/.github/blob/main/CONTRIBUTING.md)

## License

[MIT](https://github.com/BrishStack/primitives/blob/main/LICENSE)
