import { compile, createApp, defineComponent, ref } from 'vue';
import { Combobox, Dialog, DirectionProvider, Select, Tabs } from '../../src/libraries/vue/index.js';
import type { Asked, Start } from './behaviour.js';

const COUNTRIES = ['France', 'Germany', 'Japan'];
/** `Dialog.Trigger`, as `<script setup>` finds it by itself. */
const named = (all: Record<string, object>) =>
  Object.fromEntries(
    Object.entries(all).flatMap(([name, parts]) =>
      'setup' in parts ? [[name, parts]] : Object.entries(parts).map(([part, it]) => [`${name}.${part}`, it]),
    ),
  );

const render = compile(`
<main>
  <button type="button" id="count" @click="count++">{{ count }}</button>
  <Dialog.Root v-if="!gone">
    <Dialog.Trigger id="open">Open</Dialog.Trigger>
    <Dialog.Overlay class="overlay" />
    <Dialog.Content class="fade" id="mine" data-testid="dialog">
      <Dialog.Title>Hello</Dialog.Title>
      <Dialog.Description>About it</Dialog.Description>
      <input id="first" aria-label="first" />
      <Combobox.Root>
        <Combobox.Input id="inner" aria-label="inner" />
        <Combobox.Content>
          <Combobox.Item value="x">X</Combobox.Item>
        </Combobox.Content>
      </Combobox.Root>
      <Dialog.Close id="close">Close</Dialog.Close>
      <button type="button" id="gone" @click="gone = true">gone</button>
    </Dialog.Content>
  </Dialog.Root>
  <Dialog.Root :open="open" @open-change="ask">
    <Dialog.Trigger id="owned-open">Owned</Dialog.Trigger>
    <Dialog.Content data-testid="owned">
      <Dialog.Title>Owned</Dialog.Title>
      <button type="button">b</button>
    </Dialog.Content>
  </Dialog.Root>
  <Dialog.Root>
    <Dialog.Trigger id="stopped" @click.prevent>Stopped</Dialog.Trigger>
    <Dialog.Content data-testid="never">
      <Dialog.Title>Never</Dialog.Title>
    </Dialog.Content>
  </Dialog.Root>
  <Tabs.Root default-value="a" class="tabs">
    <Tabs.List aria-label="tabs">
      <Tabs.Trigger value="a">A</Tabs.Trigger>
      <Tabs.Trigger value="b" :disabled="count > 0">B</Tabs.Trigger>
      <Tabs.Trigger value="c">C</Tabs.Trigger>
    </Tabs.List>
    <Tabs.Content value="a">Panel A</Tabs.Content>
    <Tabs.Content value="b">Panel B</Tabs.Content>
    <Tabs.Content value="c">Panel C</Tabs.Content>
  </Tabs.Root>
  <form id="form">
    <Select.Root name="size" default-value="m" @update:value="size = $event">
      <Select.Trigger id="size" aria-label="Size">
        <Select.Value placeholder="Pick" />
      </Select.Trigger>
      <Select.Content>
        <Select.Item value="s">Small</Select.Item>
        <Select.Item value="m">Medium</Select.Item>
        <Select.Item value="l">Large</Select.Item>
        <Select.Item value="x" disabled>Extra</Select.Item>
      </Select.Content>
    </Select.Root>
  </form>
  <output id="chosen">{{ size }}</output>
  <Combobox.Root @input-value-change="text = $event">
    <Combobox.Input id="country" aria-label="Country" />
    <Combobox.Content>
      <Combobox.Item
        v-for="each in COUNTRIES.filter((each) => each.toLowerCase().startsWith(text.toLowerCase()))"
        :key="each"
        :value="each"
      >{{ each }}</Combobox.Item>
    </Combobox.Content>
  </Combobox.Root>
  <Combobox.Root :input-value="owned" @update:input-value="edit">
    <Combobox.Input id="text" aria-label="Text" />
  </Combobox.Root>
  <DirectionProvider dir="rtl">
    <Dialog.Root>
      <Dialog.Trigger id="rtl">RTL</Dialog.Trigger>
      <Dialog.Content data-testid="rtl">
        <Dialog.Title>R</Dialog.Title>
      </Dialog.Content>
    </Dialog.Root>
  </DirectionProvider>
</main>`);

const demo = (asked: Asked) =>
  defineComponent({
    components: named({ Combobox, Dialog, DirectionProvider, Select, Tabs }),
    setup() {
      const open = ref(false);
      const owned = ref('abcd');
      return {
        COUNTRIES,
        open,
        owned,
        gone: ref(false),
        count: ref(0),
        text: ref(''),
        size: ref(''),
        ask(next: boolean) {
          asked.open.push(next);
          if (!asked.refuse) open.value = next;
        },
        edit(next: string) {
          if (!next.includes('!')) owned.value = next;
        },
      };
    },
    render,
  });

export const start: Start = (host, asked) => {
  const app = createApp(demo(asked));
  app.mount(host);
  return () => app.unmount();
};
