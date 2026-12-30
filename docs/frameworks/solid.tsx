/** @jsxImportSource @solidjs/web */
import { Dialog, Select, Switch } from '@brishstack/primitives/solid';
import { createSignal } from 'solid-js';

export const App = () => {
  const [open, setOpen] = createSignal(false);
  const [order, setOrder] = createSignal('No order yet');

  const send = (event: SubmitEvent & { currentTarget: HTMLFormElement }) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setOrder(`${form.get('tea')}, ${form.get('gift') ? 'as a gift' : 'for me'}`);
    setOpen(false);
  };

  return (
    <>
      <p>{order()}</p>
      <Dialog.Root open={open()} onOpenChange={setOpen}>
        <Dialog.Trigger>Order tea</Dialog.Trigger>
        <Dialog.Overlay class="behind" />
        <Dialog.Content class="panel">
          <Dialog.Title>Your tea</Dialog.Title>
          <form onSubmit={send}>
            <Select.Root name="tea" defaultValue="assam">
              <Select.Trigger aria-label="Tea">
                <Select.Value />
              </Select.Trigger>
              <Select.Content class="list">
                <Select.Item value="assam">Assam</Select.Item>
                <Select.Item value="sencha">Sencha</Select.Item>
              </Select.Content>
            </Select.Root>
            <Switch.Root name="gift" class="switch">
              <Switch.Thumb /> A gift
            </Switch.Root>
            <button type="submit">Order</button>
          </form>
        </Dialog.Content>
      </Dialog.Root>
    </>
  );
};
