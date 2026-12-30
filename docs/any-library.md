# Find your framework

One package, with a part for each framework. Take the guide for your app:

| Your app is made with | Import from | Guide |
| --- | --- | --- |
| React | `@brishstack/primitives/react` | [React](react.md) |
| Preact | `@brishstack/primitives/preact` | [Preact](preact.md) |
| Vue | `@brishstack/primitives/vue` | [Vue](vue.md) |
| Solid | `@brishstack/primitives/solid` | [Solid](solid.md) |
| Svelte | `@brishstack/primitives/svelte` | [Svelte](svelte.md) |
| Angular | `@brishstack/primitives/angular` | [Angular](angular.md) |
| BrishStack | `@brishstack/primitives/dialog`, and so on | [Start](https://primitives.brishstack.com/docs/start) |
| something else, or no framework | `@brishstack/primitives/core` | this page |

The components are the same in all of them: the same parts, options, keys and attributes. Your app gets only what you import.

## Without a framework

`@brishstack/primitives/core` has a function for each component. It keeps the state, and says what to put on each element. You make the elements.

```sh
npm install @brishstack/primitives @brishstack/signals
```

A text that opens and closes, with nothing but the browser:

```ts live height=180 from=libraries/core.ts
import { createCollapsible } from '@brishstack/primitives/core';
import { createRoot, effect } from '@brishstack/signals';

/** Puts what a part needs on an element, and keeps it right. */
function put(element: HTMLElement, props: object) {
  for (const [name, value] of Object.entries(props))
    if (name.startsWith('on')) element.addEventListener(name.slice(2).toLowerCase(), value);
  // Runs again when something changes that it read.
  effect(() => {
    for (const [name, value] of Object.entries(props)) {
      if (name.startsWith('on') || name === 'ref') continue;
      if (value === undefined || value === false) element.removeAttribute(name);
      else element.setAttribute(name, value === true ? '' : value);
    }
  });
}

export default () =>
  createRoot(() => {
    const more = createCollapsible();

    const button = document.createElement('button');
    button.className = 'btn btn-outline';
    put(button, more.getTriggerProps());

    const text = document.createElement('p');
    text.textContent = 'It grows in the north east of India.';
    put(text, more.getContentProps());

    effect(() => {
      button.textContent = more.open() ? 'Less about Assam' : 'More about Assam';
      text.hidden = !more.open();
    });

    const box = document.createElement('div');
    box.className = 'grid w-64 gap-3';
    box.append(button, text);
    return box;
  });
```

Every component goes the same way:

1. Call its function: `createCollapsible()`, `createDialog()`, `createSelect()`.
2. For each part, call what gives its attributes: `getTriggerProps()`, `getContentProps()`. Put them on your element.
3. Read the state in an `effect`, and draw what changes: `more.open()`.

You write `put` once. After that it does for all of them.

## What the attributes hold

| Name | Do this |
| --- | --- |
| `onClick`, `onKeyDown`, … | listen to the event of that name, in small letters |
| `ref` | call it with the element when it is on the page, and with `undefined` before you take it away. Dialog, Select and the others that open need it |
| `style` | a text, as in HTML. Put yours behind it |
| `value`, `checked` | set them on the field itself: `input.value = …` |
| `undefined` or `false` | take the attribute away |
| all others | an attribute of that name |

Read them in an `effect`: they change with the state.

## For a framework of your own

Two things make it fit:

- `createRoot((stop) => …)` from `@brishstack/signals` holds all that a component starts. Call `stop` when your component goes.
- An `effect` that reads `getTriggerProps()` tells you when to draw again.

[`src/libraries/solid/make.ts`](https://github.com/BrishStack/primitives/blob/main/src/libraries/solid/make.ts), [`src/libraries/react/make.ts`](https://github.com/BrishStack/primitives/blob/main/src/libraries/react/make.ts) and [`src/libraries/vue/make.ts`](https://github.com/BrishStack/primitives/blob/main/src/libraries/vue/make.ts) are one file each, and good to read first.
