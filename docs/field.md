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

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `Field.Root` | `div` | Ties the parts together. It knows whether something is wrong. |
| `Field.Label` | `label` | The name of the control. |
| `Field.Control` | `input` | The input, or whatever `as` names: it gets the id, description, and invalid, required and disabled states. |
| `Field.Description` | `p` | A hint, read out with the control. |
| `Field.Error` | `p` | Shown only while the field is invalid. |

## Options

### Field.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `invalid` | `boolean` | `false` | The value failed your check: the error shows, and the control says so. |
| `disabled` | `boolean` | `false` | The control cannot be used. |
| `required` | `boolean` | `false` | The control must be filled in. |
| `controlId` | `string` | made for you | An `id` of your own for the control, to find it by. The label follows. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Field.Root` | `data-invalid`, `data-disabled` |  |
| `Field.Control` |  | `aria-describedby`, `aria-invalid` |
| `Field.Error` |  | `aria-live="polite"` |

- `data-invalid`: something is wrong with the value.
