import { useLocale } from '../internal/locale.js';
import { createContext, type Renderable, splitProps, useContext } from '@brishstack/js';
import { composeHandlers } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createNumberInput, type NumberInputApi, type NumberInputOptions } from './create-number-input.js';

const NumberContext = createContext<(NumberInputApi & { name: () => string | undefined }) | undefined>(undefined);

function useNumberInput() {
  const api = useContext(NumberContext);
  if (!api) throw new Error('@brishstack/primitives: a NumberInput part must be used inside <NumberInput.Root>.');
  return api;
}

export type NumberInputRootProps = PartProps<'div'> &
  Omit<NumberInputOptions, 'value'> & { value?: number | null | undefined; name?: string | undefined };

function Root(props: NumberInputRootProps): Renderable {
  const [own, rest] = splitProps(props, [
    'value',
    'defaultValue',
    'onValueChange',
    'min',
    'max',
    'step',
    'disabled',
    'locale',
    'name',
    'children',
  ]);
  const locale = useLocale(() => own.locale);
  const api = createNumberInput({
    value: () => own.value,
    defaultValue: own.defaultValue,
    onValueChange: (value) => own.onValueChange?.(value),
    get min() {
      return own.min;
    },
    get max() {
      return own.max;
    },
    get step() {
      return own.step;
    },
    get disabled() {
      return own.disabled;
    },
    get locale() {
      return locale();
    },
  });
  return (
    <NumberContext.Provider value={{ ...api, name: () => own.name }}>
      <Polymorphic tag="div" {...rest}>
        {own.children}
        {/* The form gets the plain number, not the text in the locale's digits. */}
        {own.name !== undefined && (
          <input type="hidden" name={own.name} value={String(api.value() ?? '')} disabled={own.disabled} />
        )}
      </Polymorphic>
    </NumberContext.Provider>
  );
}

function Input(props: PartProps<'input'>): Renderable {
  const api = useNumberInput();
  const [own, rest] = splitProps(props, ['onInput', 'onBlur', 'onKeyDown']);
  const base = api.getInputProps();
  return (
    <Polymorphic
      tag="input"
      {...rest}
      {...base}
      onInput={composeHandlers(own.onInput as ((event: Event) => void) | undefined, base.onInput)}
      onBlur={composeHandlers(own.onBlur as ((event: Event) => void) | undefined, base.onBlur)}
      onKeyDown={composeHandlers(own.onKeyDown as ((event: KeyboardEvent) => void) | undefined, base.onKeyDown)}
    />
  );
}

const stepper = (direction: 'getIncrementProps' | 'getDecrementProps') =>
  function Stepper(props: PartProps<'button'>): Renderable {
    return <Polymorphic tag="button" type="button" {...props} {...useNumberInput()[direction]()} />;
  };

/** A number field with step buttons. Name `Input` and both buttons. */
export const NumberInput = {
  Root,
  Input,
  Increment: stepper('getIncrementProps'),
  Decrement: stepper('getDecrementProps'),
};
