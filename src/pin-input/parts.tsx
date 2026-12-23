import { createContext, effect, type Renderable, signal, splitProps, untrack, useContext } from '@brishstack/js';
import { createControllable } from '../internal/controllable.js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';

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
    'children',
  ]);
  const [value, setValue] = createControllable({
    value: () => own.value,
    defaultValue: own.defaultValue ?? '',
    onChange: (next) => {
      own.onValueChange?.(next);
      if (next.length === own.length) own.onComplete?.(next);
    },
  });
  // One entry per box, so that clearing a middle one does not pull the rest along.
  const [slots, setSlots] = signal<string[]>(untrack(value).split(''));
  effect(() => {
    const outside = value();
    if (untrack(slots).join('') !== outside) setSlots(outside.split(''));
  });
  const inputs: HTMLInputElement[] = [];
  const allowed = () => (own.type === 'alphanumeric' ? /[\p{L}\p{N}]/u : /\p{Nd}/u);
  const apply = (next: string[]) => {
    setSlots(next);
    setValue(next.join(''));
  };
  const focus = (index: number) => inputs[Math.min(Math.max(index, 0), own.length - 1)]?.focus();
  const state: PinState = {
    slot: (index) => slots()[index] ?? '',
    write(index, text) {
      const chars = [...text].filter((c) => allowed().test(c)).slice(0, own.length - index);
      if (chars.length === 0) return;
      const next = [...untrack(slots)];
      for (let i = 0; i < index; i++) next[i] ??= '';
      chars.forEach((c, i) => {
        next[index + i] = c;
      });
      apply(next);
      focus(index + chars.length);
    },
    clear(index) {
      const next = [...untrack(slots)];
      next[index] = '';
      apply(next);
    },
    focus,
    register: (index, el) => {
      inputs[index] = el;
    },
    type: () => own.type ?? 'numeric',
    mask: () => Boolean(own.mask),
    disabled: () => Boolean(own.disabled),
  };
  return (
    <PinContext.Provider value={state}>
      <Polymorphic tag="div" role="group" {...rest}>
        {own.children}
        {own.name !== undefined && <input type="hidden" name={own.name} value={value()} />}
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
            pin.focus(own.index + (event.key === 'ArrowLeft' ? -1 : 1));
          }
        },
      )}
    />
  );
}

/** Boxes for a code, one character each, with paste and one-time-code autofill. */
export const PinInput = { Root, Input };
