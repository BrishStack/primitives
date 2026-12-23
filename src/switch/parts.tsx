import { createContext, type Renderable, splitProps, useContext } from '@brishstack/js';
import { composeHandlers } from '../internal/events.js';
import { FormInput } from '../internal/form-input.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createSwitch, type SwitchApi, type SwitchOptions } from './create-switch.js';

const SwitchContext = createContext<SwitchApi | undefined>(undefined);

export type SwitchRootProps = PartProps<'button'> &
  Omit<SwitchOptions, 'checked'> & {
    checked?: boolean | undefined;
    name?: string | undefined;
    value?: string | undefined;
  };

function Root(props: SwitchRootProps): Renderable {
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
  ]);
  const toggle = createSwitch({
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
  const base = toggle.getProps();
  return (
    <SwitchContext.Provider value={toggle}>
      <Polymorphic
        tag="button"
        type={props.as === undefined || props.as === 'button' ? 'button' : undefined}
        {...rest}
        {...base}
        onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, base.onClick)}
      >
        {own.children}
      </Polymorphic>
      {own.name !== undefined && (
        <FormInput
          name={own.name}
          value={own.value}
          checked={toggle.checked()}
          defaultChecked={own.defaultChecked ?? false}
          onReset={() => toggle.setChecked(own.defaultChecked ?? false)}
          required={own.required}
          disabled={own.disabled}
        />
      )}
    </SwitchContext.Provider>
  );
}

/** The part that moves. */
function Thumb(props: PartProps<'span'>): Renderable {
  const toggle = useContext(SwitchContext);
  if (!toggle) throw new Error('@brishstack/primitives: Switch.Thumb must be used inside <Switch.Root>.');
  return <Polymorphic tag="span" {...props} {...toggle.getThumbProps()} />;
}

/** A switch built on a button, with a native input behind it for forms. */
export const Switch = { Root, Thumb };
