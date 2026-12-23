import { createContext, type Renderable, Show, splitProps, useContext } from '@brishstack/js';
import { composeHandlers } from '../internal/events.js';
import { FormInput } from '../internal/form-input.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { type CheckboxApi, type CheckboxOptions, type CheckedState, createCheckbox } from './create-checkbox.js';

const CheckboxContext = createContext<CheckboxApi | undefined>(undefined);

export type CheckboxRootProps = PartProps<'button'> &
  Omit<CheckboxOptions, 'checked'> & {
    checked?: CheckedState | undefined;
    /** Give a name to take part in a form. */
    name?: string | undefined;
    /** What a form sends when checked. Default `'on'`. */
    value?: string | undefined;
  };

function Root(props: CheckboxRootProps): Renderable {
  const [own, rest] = splitProps(props, [
    'checked',
    'defaultChecked',
    'onCheckedChange',
    'disabled',
    'required',
    'name',
    'value',
    'children',
    'onClick',
    'onKeyDown',
  ]);
  const checkbox = createCheckbox({
    checked: () => own.checked,
    defaultChecked: own.defaultChecked,
    onCheckedChange: (value) => own.onCheckedChange?.(value),
    get disabled() {
      return own.disabled;
    },
    get required() {
      return own.required;
    },
  });
  const base = checkbox.getProps();
  return (
    <CheckboxContext.Provider value={checkbox}>
      <Polymorphic
        tag="button"
        type={props.as === undefined || props.as === 'button' ? 'button' : undefined}
        {...rest}
        {...base}
        onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, base.onClick)}
        onKeyDown={composeHandlers(own.onKeyDown as ((event: KeyboardEvent) => void) | undefined, base.onKeyDown)}
      >
        {own.children}
      </Polymorphic>
      {own.name !== undefined && (
        <FormInput
          name={own.name}
          value={own.value}
          checked={checkbox.checked() === true}
          defaultChecked={own.defaultChecked === true}
          onReset={() => checkbox.setChecked(own.defaultChecked ?? false)}
          required={own.required}
          disabled={own.disabled}
        />
      )}
    </CheckboxContext.Provider>
  );
}

/** Rendered only while the checkbox is checked or mixed: put the tick or the dash here. */
function Indicator(props: PartProps<'span'>): Renderable {
  const checkbox = useContext(CheckboxContext);
  if (!checkbox) throw new Error('@brishstack/primitives: Checkbox.Indicator must be used inside <Checkbox.Root>.');
  return (
    <Show when={checkbox.checked() !== false}>
      <Polymorphic tag="span" {...props} {...checkbox.getIndicatorProps()} />
    </Show>
  );
}

/** A checkbox built on a button, with a native input behind it for forms. */
export const Checkbox = { Root, Indicator };
