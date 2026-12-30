# Svelte

Dialogs, menus, date fields and all the others for a Svelte app. You write the look.

## 1. Install

In your Svelte app:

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

It needs Svelte 5.29 or later. No project yet? `npm create vite@latest my-app -- --template svelte-ts` makes one.

## 2. Make a dialog

Copy these two files, and press the button:

```svelte tab=App.svelte src/App.svelte from=frameworks/svelte/first/App.svelte check=no
<script lang="ts">
import { Dialog } from '@brishstack/primitives/svelte';
</script>

<Dialog.Root>
  <Dialog.Trigger>Send the order</Dialog.Trigger>
  <Dialog.Overlay class="behind" />
  <Dialog.Content class="panel">
    <Dialog.Title>Send it now?</Dialog.Title>
    <Dialog.Description>Assam, for Nadia.</Dialog.Description>
    <Dialog.Close>Send</Dialog.Close>
  </Dialog.Content>
</Dialog.Root>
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

Import the CSS once, in `main.ts`: `import './app.css'`.

Press Tab: the focus stays in the window. Press Escape: it closes, and the focus is on the button again. You wrote none of that.

| Part | Does |
| --- | --- |
| `Root` | holds the state. It draws nothing |
| `Trigger` | the button that opens it |
| `Overlay` | covers the page behind |
| `Content` | the window. Focus stays inside while it is open |
| `Title` | names the window for screen readers. It is needed |
| `Close` | a button that closes it |

Each part is one element of yours. What you give it goes on that element: `class`, `id`, `onclick`.

## 3. Keep the state yourself

Often your code must open or close something. Here the dialog closes when the form is sent:

```svelte tab=App.svelte src/App.svelte from=frameworks/svelte/App.svelte mark=4,17,23,30 check=no
<script lang="ts">
import { Dialog, Select, Switch } from '@brishstack/primitives/svelte';

let open = $state(false);
let tea = $state('assam');
let gift = $state(false);
let order = $state('No order yet');

const send = (event: SubmitEvent) => {
  event.preventDefault();
  order = `${tea}, ${gift ? 'as a gift' : 'for me'}`;
  open = false;
};
</script>

<p>{order}</p>
<Dialog.Root bind:open>
  <Dialog.Trigger>Order tea</Dialog.Trigger>
  <Dialog.Overlay class="behind" />
  <Dialog.Content class="panel">
    <Dialog.Title>Your tea</Dialog.Title>
    <form onsubmit={send}>
      <Select.Root bind:value={tea}>
        <Select.Trigger aria-label="Tea"><Select.Value /></Select.Trigger>
        <Select.Content class="list">
          <Select.Item value="assam">Assam</Select.Item>
          <Select.Item value="sencha">Sencha</Select.Item>
        </Select.Content>
      </Select.Root>
      <Switch.Root bind:checked={gift} class="switch"><Switch.Thumb /> A gift</Switch.Root>
      <button type="submit">Order</button>
    </form>
  </Dialog.Content>
</Dialog.Root>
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

- `bind:open` holds whether it is open, `bind:value` what is chosen, and `bind:checked` whether it is on.
- A `Select` has a `value` and an `open`.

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
| use a component of my own | `<Dialog.Trigger as={Button}>`. It must put its props on one element: `<button {...props}>` |
| draw the element myself | `{#snippet render(props)}<button {...props}>Open</button>{/snippet}` inside the part |
| hear of a change, or refuse it | `<Dialog.Root {open} onOpenChange={ask}>` |
| stop what a part does | `event.preventDefault()` in your handler. Yours runs first |
| show a message for a moment | [`createToaster()`](toast.md), from the same import |
| draw on a server | nothing more. The parts take over the HTML of the server |

## Read the other guides

All [the components](https://primitives.brishstack.com/docs/components) are here, with the same parts, options, keys and attributes. Their guides show BrishStack. Read them so:

| In the guide | In Svelte |
| --- | --- |
| `from '@brishstack/primitives/select'` | `from '@brishstack/primitives/svelte'`, for every component |
| `const [tea, setTea] = signal('assam')` | `let tea = $state('assam')` |
| `value={tea()} onValueChange={setTea}` | `bind:value={tea}` |
| `open={open()} onOpenChange={setOpen}` | `bind:open` |
| `onClick` | `onclick`. But `onValueChange` and the others that are not events of the browser stay as they are |
| `<TagsInput.List>{(tag) => …}</TagsInput.List>` | `<TagsInput.List>{#snippet children(tag)}…{/snippet}</TagsInput.List>` |
| `<TreeView.Item before={<Icon />}>` | `{#snippet before()}<Icon />{/snippet}` inside the item |
| `<For each={teas}>` | `{#each teas as tea}` |
| `<Show when={on()}>` | `{#if on}` |

## Good to know

- Import from `@brishstack/primitives/svelte` only. The other imports are for BrishStack, and do not work in Svelte.
- Your app gets only the components that you use. A dialog alone weighs about 10 kB, all included.
- To get the element of a part, use `{@attach (element) => …}`. `bind:this` gives no element.
- `Portal` and `Presence` are not here: the parts that need it are at the end of the page by themselves, and each waits for its exit animation.
- We test with Svelte 5 in Chromium, Firefox and WebKit. SvelteKit is not tested.
