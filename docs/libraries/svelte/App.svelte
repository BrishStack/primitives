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
