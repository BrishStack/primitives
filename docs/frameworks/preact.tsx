/** @jsxImportSource preact */
// Written by `npm run preact` from `docs/frameworks/react.tsx`. Change that one.
import { Dialog, Select, Switch } from '@brishstack/primitives/preact';
import { type FormEvent, useState } from 'preact/compat';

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
