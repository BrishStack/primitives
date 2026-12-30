# Forms

Give a component a `name`, and it is part of the form, as an ordinary field is.

```tsx live height=560
import { signal } from '@brishstack/js';
import { Checkbox } from '@brishstack/primitives/checkbox';
import { Field } from '@brishstack/primitives/field';
import { NumberInput } from '@brishstack/primitives/number-input';
import { RadioGroup } from '@brishstack/primitives/radio-group';

const box =
  'grid size-5 place-items-center border border-edge bg-surface text-sm';

export default () => {
  const [sent, setSent] = signal('Nothing yet');
  const send = (event: SubmitEvent) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget as HTMLFormElement);
    setSent([...data].map(([name, value]) => `${name}=${value}`).join('\n'));
  };

  return (
    <form onSubmit={send} class="grid w-64 gap-4">
      <Field.Root required class="grid gap-1">
        <Field.Label>Your name</Field.Label>
        <Field.Control name="who" class="input" />
      </Field.Root>
      <NumberInput.Root name="bags" defaultValue={2} min={1}>
        <NumberInput.Input aria-label="Bags" class="input" />
      </NumberInput.Root>
      <RadioGroup.Root
        name="tea"
        defaultValue="assam"
        aria-label="Tea"
        class="flex gap-4"
      >
        <label class="flex items-center gap-2">
          <RadioGroup.Item value="assam" class={`${box} rounded-full`}>
            <RadioGroup.Indicator>●</RadioGroup.Indicator>
          </RadioGroup.Item>
          Assam
        </label>
        <label class="flex items-center gap-2">
          <RadioGroup.Item value="sencha" class={`${box} rounded-full`}>
            <RadioGroup.Indicator>●</RadioGroup.Indicator>
          </RadioGroup.Item>
          Sencha
        </label>
      </RadioGroup.Root>
      <label class="flex items-center gap-2">
        <Checkbox.Root name="gift" class={`${box} rounded-sm`}>
          <Checkbox.Indicator>✓</Checkbox.Indicator>
        </Checkbox.Root>
        As a gift
      </label>
      <div class="flex gap-2">
        <button type="submit" class="btn btn-primary">
          Send
        </button>
        <button type="reset" class="btn">
          Start again
        </button>
      </div>
      <pre role="status">{sent()}</pre>
    </form>
  );
};
```

Send it without a name first: the browser stops, and shows where.

## What a form gets

| Component | Sends |
| --- | --- |
| Field, with an `input` | what the input says |
| NumberInput | the plain number, such as `1200.5`, whatever the language |
| Slider | one value for each thumb, all with the same name |
| Checkbox, Switch | `on`, or your `value`. Nothing while it is off |
| RadioGroup, Select, Combobox | the `value` of what is chosen |
| Listbox, TagsInput | one value for each: read them with `data.getAll('name')` |
| DateField | `2027-03-26`, in every calendar |
| TimeField | `09:30:00` |
| PinInput | the text of all boxes |
| ColorPicker | the colour, such as `#0f766e` |

Calendar, Toggle and ToggleGroup send nothing. Keep their value, and add it when you send. In a DatePicker, `name` belongs on `DatePicker.Field`.

`disabled` keeps a value out of the form, as it does for an ordinary field.

## What must be filled in

`required` stops the form while something is empty. It works with Checkbox, Switch, RadioGroup, Select, Combobox, DateField, TimeField, PinInput and TagsInput, each together with a `name`. For what stands in a Field, put it on `Field.Root`.

NumberInput, Slider, Listbox and ColorPicker do not have it. Check those when you send.

## Your own checks

The browser knows only whether something is there. What it should be, you decide: [Field](field.md) shows your message, and ties it to the control.

```tsx
import { signal } from '@brishstack/js';
import { Field } from '@brishstack/primitives/field';

export const Email = () => {
  const [error, setError] = signal('');
  const send = (event: SubmitEvent) => {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const email = String(new FormData(form).get('email'));
    setError(email.endsWith('@example.com') ? '' : 'Use your work address.');
    if (error()) form.querySelector('input')?.focus();
  };

  return (
    <form onSubmit={send} novalidate>
      <Field.Root invalid={error() !== ''}>
        <Field.Label>Email</Field.Label>
        <Field.Control name="email" type="email" />
        <Field.Error>{error()}</Field.Error>
      </Field.Root>
      <button type="submit">Send</button>
    </form>
  );
};
```

- Show the message after they leave the field or send, not while they type.
- Say what to do, not only that it is wrong.
- Put the focus on the first field with a mistake.
- Check on the server again. Anyone can send a form without your page.

## A component in a Field

`Field.Control` can be another part, so that the label and the message belong to it:

```tsx
import { Field } from '@brishstack/primitives/field';
import { Select } from '@brishstack/primitives/select';

export const Size = () => (
  <Select.Root name="size">
    <Field.Root>
      <Field.Label>Size</Field.Label>
      <Field.Control as={Select.Trigger}>
        <Select.Value placeholder="Pick one" />
      </Field.Control>
    </Field.Root>
    <Select.Content>
      <Select.Item value="s">Small</Select.Item>
      <Select.Item value="l">Large</Select.Item>
    </Select.Content>
  </Select.Root>
);
```

### Several controls with one name

A label belongs to one control. A date has three boxes, and a group has several buttons, so `Field` does not fit them. Give the words an `id`, and name the group with it:

```tsx
import { signal } from '@brishstack/js';
import { DatePicker } from '@brishstack/primitives/date-picker';
import { ToggleGroup } from '@brishstack/primitives/toggle-group';

export const Work = () => {
  const [error, setError] = signal('Choose the first day.');

  return (
    <>
      <span id="from">First day</span>
      <DatePicker.Root onValueChange={(day) => setError(day ? '' : 'Choose the first day.')}>
        <DatePicker.Field name="from" aria-labelledby="from" aria-describedby="from-error" />
      </DatePicker.Root>
      <span id="from-error" aria-live="polite">{error()}</span>

      <span id="days">Working days</span>
      <ToggleGroup.Root type="multiple" aria-labelledby="days">
        <ToggleGroup.Item value="mon">Mon</ToggleGroup.Item>
        <ToggleGroup.Item value="tue">Tue</ToggleGroup.Item>
      </ToggleGroup.Root>
    </>
  );
};
```

The same goes for DateField, TimeField, PinInput and RadioGroup. To stop a whole part of a form, put it in a `<fieldset disabled>`. Slider and Listbox do not hear of that: give them `disabled` themselves. A ColorPicker cannot be stopped yet, so leave it out and show the colour.

## A reset

`<button type="reset">` puts ordinary fields, Checkbox, Switch and RadioGroup back to how they started. The others keep what they have. Keep their value yourself, and put it back:

```tsx
import { signal } from '@brishstack/js';
import { NumberInput } from '@brishstack/primitives/number-input';

export const Bags = () => {
  const [bags, setBags] = signal<number | null>(2);

  return (
    <form onReset={() => setBags(2)}>
      <NumberInput.Root name="bags" value={bags()} onValueChange={setBags}>
        <NumberInput.Input aria-label="Bags" />
      </NumberInput.Root>
      <button type="reset">Start again</button>
    </form>
  );
};
```
