# Field

A label, description and error tied to a control.

```tsx
<Field.Root invalid={!!error()} required>
  <Field.Label>Email</Field.Label>
  <Field.Control type="email" />
  <Field.Description>We never share it.</Field.Description>
  <Field.Error>{error()}</Field.Error>
</Field.Root>
```

`Control` is an `input`, or what `as` names. It gets the id, `aria-describedby`, `aria-invalid`, `required` and `disabled`. `Error` is in the page only while `invalid`, and is announced politely. Field does not validate: you decide `invalid`.

## Keys

Those of the control inside it.
