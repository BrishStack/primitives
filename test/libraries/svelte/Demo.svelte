<script lang="ts">
import { Combobox, Dialog, DirectionProvider, Select, Tabs } from '../../../src/libraries/svelte/index.js';
import type { Asked } from '../behaviour.js';

const COUNTRIES = ['France', 'Germany', 'Japan'];
const { asked }: { asked: Asked } = $props();
let open = $state(false);
let gone = $state(false);
let count = $state(0);
let text = $state('');
let size = $state('');
let owned = $state('abcd');
</script>

<main>
  <button type="button" id="count" onclick={() => count++}>{count}</button>
  {#if !gone}
    <Dialog.Root>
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
        <button type="button" id="gone" onclick={() => (gone = true)}>gone</button>
      </Dialog.Content>
    </Dialog.Root>
  {/if}
  <Dialog.Root
    {open}
    onOpenChange={(next) => {
      asked.open.push(next);
      if (!asked.refuse) open = next;
    }}
  >
    <Dialog.Trigger id="owned-open">Owned</Dialog.Trigger>
    <Dialog.Content data-testid="owned">
      <Dialog.Title>Owned</Dialog.Title>
      <button type="button">b</button>
    </Dialog.Content>
  </Dialog.Root>
  <Dialog.Root>
    <Dialog.Trigger id="stopped" onclick={(event) => event.preventDefault()}>Stopped</Dialog.Trigger>
    <Dialog.Content data-testid="never">
      <Dialog.Title>Never</Dialog.Title>
    </Dialog.Content>
  </Dialog.Root>
  <Tabs.Root defaultValue="a" class="tabs">
    <Tabs.List aria-label="tabs">
      <Tabs.Trigger value="a">A</Tabs.Trigger>
      <Tabs.Trigger value="b" disabled={count > 0}>B</Tabs.Trigger>
      <Tabs.Trigger value="c">C</Tabs.Trigger>
    </Tabs.List>
    <Tabs.Content value="a">Panel A</Tabs.Content>
    <Tabs.Content value="b">Panel B</Tabs.Content>
    <Tabs.Content value="c">Panel C</Tabs.Content>
  </Tabs.Root>
  <form id="form">
    <Select.Root name="size" defaultValue="m" onValueChange={(next) => (size = next)}>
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
  <output id="chosen">{size}</output>
  <Combobox.Root onInputValueChange={(next) => (text = next)}>
    <Combobox.Input id="country" aria-label="Country" />
    <Combobox.Content>
      {#each COUNTRIES.filter((each) => each.toLowerCase().startsWith(text.toLowerCase())) as each (each)}
        <Combobox.Item value={each}>{each}</Combobox.Item>
      {/each}
    </Combobox.Content>
  </Combobox.Root>
  <Combobox.Root bind:inputValue={() => owned, (next) => !next?.includes('!') && (owned = next ?? '')}>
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
</main>
