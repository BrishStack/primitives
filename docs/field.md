# Field

Ties a label, a description and an error to a control, so that screen readers read them with it. Use one for each control of a form.

```tsx live
import { signal } from '@brishstack/js';
import { Field } from '@brishstack/primitives/field';

export default () => {
  const [error, setError] = signal('');
  const check = (email: string) =>
    setError(email.includes('@') ? '' : 'Write an address with an @.');

  return (
    <Field.Root
      invalid={error() !== ''}
      required
      class="grid w-full max-w-xs gap-1.5"
    >
      <Field.Label>Email</Field.Label>
      <Field.Control
        type="email"
        class="input"
        onBlur={(event) => check(event.currentTarget.value)}
      />
      <Field.Description class="text-quiet">
        We never share it.
      </Field.Description>
      <Field.Error class="text-danger-text">{error()}</Field.Error>
    </Field.Root>
  );
};
```

The classes are only an example: the parts have no styles of their own.

`Control` is an `input`, or what `as` names. It gets the id, `aria-describedby`, `aria-invalid`, `required` and `disabled`. `Error` is in the page only while `invalid`, and is announced politely. Field does not validate: you decide `invalid`.

## Keys

Those of the control inside it.
