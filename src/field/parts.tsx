import { createContext, onMount, type Renderable, Show, signal, splitProps, useContext } from '@brishstack/js';
import { createIds } from '../internal/ids.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';

interface FieldState {
  ids: Record<'control' | 'description' | 'error', string>;
  invalid: () => boolean;
  disabled: () => boolean;
  required: () => boolean;
  describedBy: () => string | undefined;
  register: (part: 'description' | 'error') => () => void;
}

const FieldContext = createContext<FieldState | undefined>(undefined);

function useField(): FieldState {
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
  const ids = createIds('control', 'description', 'error');
  const [present, setPresent] = signal<{ description: number; error: number }>({ description: 0, error: 0 });
  const field: FieldState = {
    ids,
    invalid: () => Boolean(own.invalid),
    disabled: () => Boolean(own.disabled),
    required: () => Boolean(own.required),
    describedBy: () =>
      [present().description ? ids.description : '', present().error ? ids.error : ''].filter(Boolean).join(' ') ||
      undefined,
    register(part) {
      setPresent((p) => ({ ...p, [part]: p[part] + 1 }));
      return () => setPresent((p) => ({ ...p, [part]: p[part] - 1 }));
    },
  };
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
  return (
    <Polymorphic
      tag="input"
      {...props}
      id={field.ids.control}
      aria-describedby={field.describedBy()}
      aria-invalid={field.invalid() ? 'true' : undefined}
      required={field.required()}
      disabled={field.disabled()}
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
