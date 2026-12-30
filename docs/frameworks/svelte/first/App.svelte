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
