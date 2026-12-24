import { createContext, type Renderable, splitProps, untrack, useContext } from '@brishstack/js';
import { rtlOf } from '../internal/direction.js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { FormValue } from '../internal/form-input.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createPinInput } from './create-pin-input.js';

export type PinInputRootProps = PartProps<'div'> & {
  /** How many characters. */
  length: number;
  value?: string | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  /** When every box is filled. */
  onComplete?: ((value: string) => void) | undefined;
  /** Default `'numeric'`. */
  type?: 'numeric' | 'alphanumeric' | undefined;
  /** Show dots. */
  mask?: boolean | undefined;
  disabled?: boolean | undefined;
  name?: string | undefined;
  /** With a name: the form is not sent while it is empty. */
  required?: boolean | undefined;
};

interface PinState {
  slot: (index: number) => string;
  /** Writes `text` from `index` on, and moves focus after it. */
  write: (index: number, text: string) => void;
  clear: (index: number) => void;
  focus: (index: number) => void;
  register: (index: number, el: HTMLInputElement) => void;
  type: () => 'numeric' | 'alphanumeric';
  mask: () => boolean;
  disabled: () => boolean;
}

const PinContext = createContext<PinState | undefined>(undefined);

function Root(props: PinInputRootProps): Renderable {
  const [own, rest] = splitProps(props, [
    'length',
    'value',
    'defaultValue',
    'onValueChange',
    'onComplete',
    'type',
    'mask',
    'disabled',
    'name',
    'required',
    'children',
  ]);
  const pin = createPinInput({
    length: () => own.length,
    value: () => own.value,
    defaultValue: own.defaultValue,
    onValueChange: (next) => own.onValueChange?.(next),
    onComplete: (next) => own.onComplete?.(next),
    type: () => own.type,
  });
  const inputs: HTMLInputElement[] = [];
  const focus = (index: number) => inputs[Math.min(Math.max(index, 0), own.length - 1)]?.focus();
  const state: PinState = {
    slot: pin.slot,
    write(index, text) {
      const written = pin.write(index, text);
      if (written) focus(index + written);
    },
    clear: pin.clear,
    focus,
    register: (index, el) => {
      inputs[index] = el;
    },
    type: pin.type,
    mask: () => Boolean(own.mask),
    disabled: () => Boolean(own.disabled),
  };
  return (
    <PinContext.Provider value={state}>
      <Polymorphic tag="div" role="group" {...rest}>
        {own.children}
        {own.name !== undefined && (
          <FormValue name={own.name} value={pin.value()} required={own.required} disabled={own.disabled} />
        )}
      </Polymorphic>
    </PinContext.Provider>
  );
}

/** One box. Name each with `aria-label`. */
function Input(props: PartProps<'input'> & { index: number }): Renderable {
  const pin = useContext(PinContext);
  if (!pin) throw new Error('@brishstack/primitives: PinInput.Input must be used inside <PinInput.Root>.');
  const [own, rest] = splitProps(props, ['index', 'onInput', 'onKeyDown', 'onPaste', 'onFocus', 'ref']);
  return (
    <Polymorphic
      tag="input"
      {...rest}
      type={pin.mask() ? 'password' : 'text'}
      inputmode={pin.type() === 'numeric' ? 'numeric' : 'text'}
      autocomplete={own.index === 0 ? 'one-time-code' : 'off'}
      disabled={pin.disabled()}
      prop:value={pin.slot(own.index)}
      ref={mergeRefs<HTMLInputElement>(own.ref as never, (el) => pin.register(own.index, el))}
      onFocus={composeHandlers(own.onFocus as ((event: Event) => void) | undefined, (event: Event) =>
        (event.target as HTMLInputElement).select(),
      )}
      onInput={composeHandlers(own.onInput as ((event: Event) => void) | undefined, (event: Event) => {
        const input = event.target as HTMLInputElement;
        const text = input.value;
        if (text === '') pin.clear(own.index);
        else {
          // Typing over a filled box gives two characters: the old one and the new.
          const old = untrack(() => pin.slot(own.index));
          pin.write(own.index, old && text.length === 2 ? text.replace(old, '') : text);
          // A character that is not allowed stays in the box otherwise.
          input.value = untrack(() => pin.slot(own.index));
        }
      })}
      onPaste={composeHandlers(
        own.onPaste as ((event: ClipboardEvent) => void) | undefined,
        (event: ClipboardEvent) => {
          event.preventDefault();
          pin.write(0, event.clipboardData?.getData('text') ?? '');
        },
      )}
      onKeyDown={composeHandlers(
        own.onKeyDown as ((event: KeyboardEvent) => void) | undefined,
        (event: KeyboardEvent) => {
          if (event.key === 'Backspace') {
            event.preventDefault();
            if (untrack(() => pin.slot(own.index))) pin.clear(own.index);
            else {
              pin.clear(Math.max(own.index - 1, 0));
              pin.focus(own.index - 1);
            }
          } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            const back = rtlOf(event.currentTarget as Element) === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
            pin.focus(own.index + (event.key === back ? -1 : 1));
          }
        },
      )}
    />
  );
}

/** Boxes for a code, one character each, with paste and one-time-code autofill. */
export const PinInput = { Root, Input };
