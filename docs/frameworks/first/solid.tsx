/** @jsxImportSource @solidjs/web */
import { Dialog } from '@brishstack/primitives/solid';

export const App = () => (
  <Dialog.Root>
    <Dialog.Trigger>Send the order</Dialog.Trigger>
    <Dialog.Overlay class="behind" />
    <Dialog.Content class="panel">
      <Dialog.Title>Send it now?</Dialog.Title>
      <Dialog.Description>Assam, for Nadia.</Dialog.Description>
      <Dialog.Close>Send</Dialog.Close>
    </Dialog.Content>
  </Dialog.Root>
);
