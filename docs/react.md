# React

Dialogs, menus, date fields and all the others for a React app. You write the look.

## 1. Install

In your React app:

```sh tab=npm
npm install @brishstack/primitives
```

```sh tab=pnpm
pnpm add @brishstack/primitives
```

```sh tab=yarn
yarn add @brishstack/primitives
```

```sh tab=bun
bun add @brishstack/primitives
```

It needs React 19. No project yet? `npm create vite@latest my-app -- --template react-ts` makes one.

## 2. Make a dialog

Copy these two files, and press the button:

```tsx tab=App.tsx src/App.tsx from=frameworks/first/react.tsx check=no
import { Dialog } from '@brishstack/primitives/react';

export const App = () => (
  <Dialog.Root>
    <Dialog.Trigger>Send the order</Dialog.Trigger>
    <Dialog.Overlay className="behind" />
    <Dialog.Content className="panel">
      <Dialog.Title>Send it now?</Dialog.Title>
      <Dialog.Description>Assam, for Nadia.</Dialog.Description>
      <Dialog.Close>Send</Dialog.Close>
    </Dialog.Content>
  </Dialog.Root>
);
```

```css tab=app.css src/app.css
.behind {
  position: fixed;
  inset: 0;
  background: rgb(0 0 0 / 0.5);
}

.panel {
  position: fixed;
  inset: 0;
  margin: auto;
  width: 18rem;
  height: fit-content;
  padding: 1.25rem;
  border-radius: 0.75rem;
  background: white;
}
```

Import the CSS once, in `main.tsx`: `import './app.css'`.

Press Tab: the focus stays in the window. Press Escape: it closes, and the focus is on the button again. You wrote none of that.

| Part | Does |
| --- | --- |
| `Root` | holds the state. It draws nothing |
| `Trigger` | the button that opens it |
| `Overlay` | covers the page behind |
| `Content` | the window. Focus stays inside while it is open |
| `Title` | names the window for screen readers. It is needed |
| `Close` | a button that closes it |

Each part is one element of yours. What you give it goes on that element: `className`, `id`, `onClick`, `ref`.

## 3. Keep the state yourself

Often your code must open or close something. Here the dialog closes when the form is sent:

```tsx tab=App.tsx src/App.tsx from=frameworks/react.tsx mark=5,18 check=no
import { Dialog, Select, Switch } from '@brishstack/primitives/react';
import { type FormEvent, useState } from 'react';

export const App = () => {
  const [open, setOpen] = useState(false);
  const [order, setOrder] = useState('No order yet');

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setOrder(`${form.get('tea')}, ${form.get('gift') ? 'as a gift' : 'for me'}`);
    setOpen(false);
  };

  return (
    <>
      <p>{order}</p>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger>Order tea</Dialog.Trigger>
        <Dialog.Overlay className="behind" />
        <Dialog.Content className="panel">
          <Dialog.Title>Your tea</Dialog.Title>
          <form onSubmit={send}>
            <Select.Root name="tea" defaultValue="assam">
              <Select.Trigger aria-label="Tea">
                <Select.Value />
              </Select.Trigger>
              <Select.Content className="list">
                <Select.Item value="assam">Assam</Select.Item>
                <Select.Item value="sencha">Sencha</Select.Item>
              </Select.Content>
            </Select.Root>
            <Switch.Root name="gift" className="switch">
              <Switch.Thumb /> A gift
            </Switch.Root>
            <button type="submit">Order</button>
          </form>
        </Dialog.Content>
      </Dialog.Root>
    </>
  );
};
```

```css tab=app.css src/app.css
.list {
  z-index: 1;
  padding: 0.25rem;
  border: 1px solid #ccc;
  border-radius: 0.5rem;
  background: white;
}

.list :focus {
  background: #eee;
  outline: none;
}

.switch[data-state="checked"] {
  background: green;
  color: white;
}
```

Add the new CSS below what you have.

- `open` is your state, and `onOpenChange` tells you when it should change. That is the same everywhere: `value` and `onValueChange`, `checked` and `onCheckedChange`.
- `Select` and `Switch` keep their own state here. With a `name`, the form gets their value.

[Who keeps the state](state.md)

## How do I …

| I want to | Write |
| --- | --- |
| let the component keep the state | `<Dialog.Root defaultOpen>` in place of your own state |
| put the value in a form | `name="tea"`. [Forms](forms.md) |
| style a state | CSS: `.switch[data-state="checked"] { … }`. [Every state](#read-the-other-guides) is in the guide of the component |
| draw a link in place of a button | `<Dialog.Trigger as="a" href="/help">` |
| write from right to left, or use another language | `<DirectionProvider dir="rtl" locale="ar">` around your app. [Languages](languages.md) |
| move it in and out | CSS on `data-state="open"` and `data-state="closed"`. [Movement](movement.md) |
| use a component of my own | `<Dialog.Trigger as={Button}>`. It must pass its props and `ref` on to one element |
| draw the element myself | `<Dialog.Trigger render={(props) => <button {...props} />} />` |
| stop what a part does | `event.preventDefault()` in your handler. Yours runs first |
| show a message for a moment | [`createToaster()`](toast.md), from the same import |
| draw on a server | nothing more. The parts take over the HTML of the server |

## Read the other guides

All [the components](https://primitives.brishstack.com/docs/components) are here, with the same parts, options, keys and attributes. Their guides show BrishStack. Read them so:

| In the guide | In React |
| --- | --- |
| `from '@brishstack/primitives/select'` | `from '@brishstack/primitives/react'`, for every component |
| `class="…"` | `className="…"` |
| `const [on, setOn] = signal(false)` | `const [on, setOn] = useState(false)` |
| `checked={on()}` | `checked={on}` |
| `onInput` | `onChange` |
| `<For each={teas}>{(tea) => …}</For>` | `{teas.map((tea) => …)}` |
| `<Show when={on()}>…</Show>` | `{on && …}` |

## Good to know

- Import from `@brishstack/primitives/react` only. The other imports are for BrishStack, and do not work in React.
- Your app gets only the components that you use. A dialog alone weighs about 10 kB, all included.
- In a framework with server components, such as Next.js, begin the file with `'use client'`.
- `Portal` and `Presence` are not here: React has `createPortal`, and each part already waits for its exit animation.
- We test with React 19 in Chromium, Firefox and WebKit. Preact and React 18 are not tested.
