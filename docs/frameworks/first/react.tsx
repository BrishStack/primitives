/** @jsxImportSource react */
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
