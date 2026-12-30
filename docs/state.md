# Who keeps the state

Each component can keep its own state, or you keep it. Both ways use the same three names. Elsewhere the two are called uncontrolled and controlled.

```tsx live
import { signal } from '@brishstack/js';
import { Switch } from '@brishstack/primitives/switch';

const track =
  'flex h-8 w-14 rounded-full bg-edge p-1 transition-colors data-[state=checked]:bg-success';
const thumb =
  'size-6 rounded-full bg-white transition-transform data-[state=checked]:translate-x-6';

export default () => {
  const [on, setOn] = signal(false);

  return (
    <div class="grid justify-items-start gap-4">
      <Switch.Root defaultChecked aria-label="It keeps this one" class={track}>
        <Switch.Thumb class={thumb} />
      </Switch.Root>
      <Switch.Root
        checked={on()}
        onCheckedChange={setOn}
        aria-label="You keep this one"
        class={track}
      >
        <Switch.Thumb class={thumb} />
      </Switch.Root>
      <button type="button" class="btn" onClick={() => setOn(!on())}>
        Yours is {on() ? 'on' : 'off'}
      </button>
    </div>
  );
};
```

## The three names

| | It keeps the state | You keep the state |
| --- | --- | --- |
| how it starts | `defaultValue` | your signal |
| what it is now | | `value` |
| when it should change | `onValueChange`, if you want to know | `onValueChange`, and you must change `value` |

`value` has another name where that says more: `open`, `checked`, `pressed`, `page`, `index`, `size` or `expanded`. The other two follow, such as `defaultOpen` and `onOpenChange`.

## Which one to take

Let the component keep it, as long as nobody else needs to know. A form gets the value without you too: it needs only a [`name`](forms.md).

Keep it yourself when something else on the page uses it or changes it, or when it should last: in the address, in a store, on a server.

## Say no

When you keep it, nothing changes until you change it. So a change can be refused:

```tsx
import { signal } from '@brishstack/js';
import { Tabs } from '@brishstack/primitives/tabs';

export const Steps = (props: { paid: boolean }) => {
  const [step, setStep] = signal('order');

  return (
    <Tabs.Root
      value={step()}
      onValueChange={(next) => {
        if (next === 'done' && !props.paid) return;
        setStep(next);
      }}
    >
      <Tabs.List aria-label="Steps">
        <Tabs.Trigger value="order">Order</Tabs.Trigger>
        <Tabs.Trigger value="done">Done</Tabs.Trigger>
      </Tabs.List>
    </Tabs.Root>
  );
};
```

## Open it from somewhere else

A dialog needs no `Trigger`. Any code can open it, such as an item of a menu or an answer from the server:

```tsx
import { signal } from '@brishstack/js';
import { Dialog } from '@brishstack/primitives/dialog';

export const [isLate, setIsLate] = signal(false);

export const Late = () => (
  <Dialog.Root open={isLate()} onOpenChange={setIsLate}>
    <Dialog.Content>
      <Dialog.Title>Your tea is late</Dialog.Title>
      <Dialog.Close>I can wait</Dialog.Close>
    </Dialog.Content>
  </Dialog.Root>
);
```

Without a `Trigger`, the focus goes back to where it was before.

## Two mistakes

- **`value` without `onValueChange`.** Then nothing can change it, and the component seems broken. To give only a start, write `defaultValue`.
- **`undefined` as a value.** It means that the component keeps the state. For “nothing chosen” use `''`, `null` or `[]`, whichever the options of the component name.
