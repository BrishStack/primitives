# Vue

Dialogs, menus, date fields and all the others for a Vue app. You write the look.

## 1. Install

In your Vue app:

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

It needs Vue 3.5. No project yet? `npm create vite@latest my-app -- --template vue-ts` makes one.

## 2. Make a dialog

Copy these two files, and press the button:

```vue tab=App.vue src/App.vue from=frameworks/vue/first/App.vue check=no
<script setup lang="ts">
import { Dialog } from '@brishstack/primitives/vue';
</script>

<template>
  <Dialog.Root>
    <Dialog.Trigger>Send the order</Dialog.Trigger>
    <Dialog.Overlay class="behind" />
    <Dialog.Content class="panel">
      <Dialog.Title>Send it now?</Dialog.Title>
      <Dialog.Description>Assam, for Nadia.</Dialog.Description>
      <Dialog.Close>Send</Dialog.Close>
    </Dialog.Content>
  </Dialog.Root>
</template>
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

Each part is one element of yours. What you give it goes on that element: `class`, `id`, `@click`.

## 3. Keep the state yourself

Often your code must open or close something. Here the dialog closes when the form is sent:

```vue tab=App.vue src/App.vue from=frameworks/vue/App.vue mark=5,18,24,31 check=no
<script setup lang="ts">
import { Dialog, Select, Switch } from '@brishstack/primitives/vue';
import { ref } from 'vue';

const open = ref(false);
const tea = ref('assam');
const gift = ref(false);
const order = ref('No order yet');

const send = () => {
  order.value = `${tea.value}, ${gift.value ? 'as a gift' : 'for me'}`;
  open.value = false;
};
</script>

<template>
  <p>{{ order }}</p>
  <Dialog.Root v-model:open="open">
    <Dialog.Trigger>Order tea</Dialog.Trigger>
    <Dialog.Overlay class="behind" />
    <Dialog.Content class="panel">
      <Dialog.Title>Your tea</Dialog.Title>
      <form @submit.prevent="send">
        <Select.Root v-model="tea">
          <Select.Trigger aria-label="Tea"><Select.Value /></Select.Trigger>
          <Select.Content class="list">
            <Select.Item value="assam">Assam</Select.Item>
            <Select.Item value="sencha">Sencha</Select.Item>
          </Select.Content>
        </Select.Root>
        <Switch.Root v-model="gift" class="switch"><Switch.Thumb /> A gift</Switch.Root>
        <button type="submit">Order</button>
      </form>
    </Dialog.Content>
  </Dialog.Root>
</template>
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

- `v-model` holds the value: what is chosen, or whether it is on.
- `v-model:open` holds whether it is open. A `Select` has both.

[Who keeps the state](state.md)

## How do I …

| I want to | Write |
| --- | --- |
| let the component keep the state | `<Dialog.Root default-open>` in place of your own state |
| put the value in a form | `name="tea"`. [Forms](forms.md) |
| style a state | CSS: `.switch[data-state="checked"] { … }`. [Every state](#read-the-other-guides) is in the guide of the component |
| draw a link in place of a button | `<Dialog.Trigger as="a" href="/help">` |
| write from right to left, or use another language | `<DirectionProvider dir="rtl" locale="ar">` around your app. [Languages](languages.md) |
| move it in and out | CSS on `data-state="open"` and `data-state="closed"`. [Movement](movement.md) |
| use a component of my own | `<Dialog.Trigger :as="Button">`. It must have one element at its root |
| hear of a change, or refuse it | `<Dialog.Root :open="open" @open-change="ask">` |
| stop what a part does | `event.preventDefault()` in your handler, or `@click.prevent`. Yours runs first |
| show a message for a moment | [`createToaster()`](toast.md), from the same import |
| draw on a server | nothing more. The parts take over the HTML of the server |

## Read the other guides

All [the components](https://primitives.brishstack.com/docs/components) are here, with the same parts, options, keys and attributes. Their guides show BrishStack. Read them so:

| In the guide | In Vue |
| --- | --- |
| `from '@brishstack/primitives/select'` | `from '@brishstack/primitives/vue'`, for every component |
| `const [tea, setTea] = signal('assam')` | `const tea = ref('assam')` |
| `value={tea()} onValueChange={setTea}` | `v-model="tea"` |
| `open={open()} onOpenChange={setOpen}` | `v-model:open="open"` |
| `defaultValue="assam"` | `default-value="assam"` |
| `<TagsInput.List>{(tag) => …}</TagsInput.List>` | `<TagsInput.List v-slot="tag">…</TagsInput.List>` |
| `<TreeView.Item before={<Icon />}>` | `<template #before><Icon /></template>` inside the item |
| `<For each={teas}>` | `v-for="tea in teas"` |
| `<Show when={on()}>` | `v-if="on"` |

## Good to know

- Import from `@brishstack/primitives/vue` only. The other imports are for BrishStack, and do not work in Vue.
- Your app gets only the components that you use. A dialog alone weighs about 10 kB, all included.
- A Checkbox can be `'indeterminate'` too, so its state is `ref<boolean | 'indeterminate'>(false)` in TypeScript.
- `render`, `Portal` and `Presence` are not here: Vue has slots, `Teleport`, and each part already waits for its exit animation.
- We test with Vue 3.5 in Chromium, Firefox and WebKit. Nuxt is not tested.
