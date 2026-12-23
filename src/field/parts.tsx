import { createContext, onMount, type Renderable, Show, splitProps, useContext } from '@brishstack/js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createField, type FieldApi } from './create-field.js';

const FieldContext = createContext<FieldApi | undefined>(undefined);

function useField(): FieldApi {
  const field = useContext(FieldContext);
  if (!field) throw new Error('@brishstack/primitives: a Field part must be used inside <Field.Root>.');
  return field;
}

export type FieldRootProps = PartProps<'div'> & {
  /** The value failed your check: the error shows and the control says so. */
  invalid?: boolean | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
};

function Root(props: FieldRootProps): Renderable {
  const [own, rest] = splitProps(props, ['invalid', 'disabled', 'required', 'children']);
  const field = createField({
    invalid: () => own.invalid,
    disabled: () => own.disabled,
    required: () => own.required,
  });
  return (
    <FieldContext.Provider value={field}>
      <Polymorphic
        tag="div"
        {...rest}
        data-invalid={own.invalid ? '' : undefined}
        data-disabled={own.disabled ? '' : undefined}
      >
        {own.children}
      </Polymorphic>
    </FieldContext.Provider>
  );
}

function Label(props: PartProps<'label'>): Renderable {
  const field = useField();
  return <Polymorphic tag="label" {...props} for={field.ids.control} />;
}

/** The input, or whatever `as` names: it gets the id, description, and invalid, required and disabled states. */
function Control(props: PartProps<'input'>): Renderable {
  const field = useField();
  const [own, rest] = splitProps(props, ['required', 'disabled', 'aria-describedby']);
  return (
    <Polymorphic
      tag="input"
      {...rest}
      id={field.ids.control}
      aria-describedby={[own['aria-describedby'], field.describedBy()].filter(Boolean).join(' ') || undefined}
      aria-invalid={field.invalid() ? 'true' : undefined}
      required={field.required() || Boolean(own.required)}
      disabled={field.disabled() || Boolean(own.disabled)}
    />
  );
}

function Description(props: PartProps<'p'>): Renderable {
  const field = useField();
  onMount(() => field.register('description'));
  return <Polymorphic tag="p" {...props} id={field.ids.description} />;
}

function ErrorText(props: PartProps<'p'>): Renderable {
  const field = useField();
  onMount(() => field.register('error'));
  return <Polymorphic tag="p" aria-live="polite" {...props} id={field.ids.error} />;
}

/** Shown only while the field is invalid. */
function FieldError(props: PartProps<'p'>): Renderable {
  const field = useField();
  return (
    <Show when={field.invalid()}>
      <ErrorText {...props} />
    </Show>
  );
}

/** A labelled control with its description and error. It wires them up; it does not validate. */
export const Field = { Root, Label, Control, Description, Error: FieldError };
