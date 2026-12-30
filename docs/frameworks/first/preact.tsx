/** @jsxImportSource preact */
// Written by `npm run preact` from `docs/frameworks/first/react.tsx`. Change that one.
import { Dialog } from '@brishstack/primitives/preact';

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
