import { FormValue } from '../internal/form-input.js';
import {
  createContext,
  effect,
  onCleanup,
  type Renderable,
  signal,
  splitProps,
  untrack,
  useContext,
} from '@brishstack/js';
import { Portal } from '@brishstack/web';
import { DirectionContext, portalDir } from '../internal/direction.js';
import { toFront } from '../internal/to-front.js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { createIds } from '../internal/ids.js';
import { registerLayer } from '../internal/layers.js';
import { enabledOptions } from '../internal/options.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createPosition, type Placement } from '../positioning/index.js';
import { createCombobox } from './create-combobox.js';

export type ComboboxRootProps = {
  value?: string | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  inputValue?: string | undefined;
  defaultInputValue?: string | undefined;
  /** The text as it is typed: filter your items with it. */
  onInputValueChange?: ((text: string) => void) | undefined;
  open?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  disabled?: boolean | undefined;
  /** A form is not submitted while nothing is chosen. */
  required?: boolean | undefined;
  name?: string | undefined;
  placement?: Placement | undefined;
  offset?: number | undefined;
  children?: Renderable;
};

interface ComboboxState {
  ids: Record<'content', string>;
  value: () => string | undefined;
  text: () => string;
  open: () => boolean;
  disabled: () => boolean;
  highlighted: () => string | undefined;
  type: (text: string) => void;
  choose: (value: string, label: string) => void;
  setOpen: (open: boolean) => void;
  clear: () => void;
  highlight: (id: string | undefined) => void;
  move: (where: 'next' | 'previous' | 'first' | 'last') => void;
  input: () => HTMLElement | undefined;
  setInput: (el: HTMLElement) => void;
  setContent: (el: HTMLElement) => void;
  content: () => HTMLElement | undefined;
  position: ReturnType<typeof createPosition>;
}

const ComboboxContext = createContext<ComboboxState | undefined>(undefined);

function useCombobox(): ComboboxState {
  const combobox = useContext(ComboboxContext);
  if (!combobox) throw new Error('@brishstack/primitives: a Combobox part must be used inside <Combobox.Root>.');
  return combobox;
}

function Root(props: ComboboxRootProps): Renderable {
  const api = createCombobox({
    value: () => props.value,
    defaultValue: props.defaultValue,
    onValueChange: (next) => props.onValueChange?.(next),
    inputValue: () => props.inputValue,
    defaultInputValue: props.defaultInputValue,
    onInputValueChange: (next) => props.onInputValueChange?.(next),
    open: () => props.open,
    onOpenChange: (next) => props.onOpenChange?.(next),
    disabled: () => props.disabled,
  });
  const { value, open, highlighted, highlight, setOpen } = api;
  const [input, setInput] = signal<HTMLElement | undefined>(undefined);
  const [content, setContent] = signal<HTMLElement | undefined>(undefined);
  const position = createPosition({
    anchor: input,
    floating: content,
    open,
    placement: () => props.placement ?? 'bottom-start',
    offset: props.offset,
  });

  effect(() => {
    const node = content();
    if (!open() || !node) return;
    onCleanup(
      registerLayer({
        node: () => node,
        trigger: input,
        // Escape is handled on the input, which has focus.
        dismissOnFocusOutside: true,
        onOutsidePress: () => setOpen(false),
      }),
    );
  });

  const state: ComboboxState = {
    ...api,
    move(where) {
      const items = enabledOptions(untrack(content));
      const at = items.findIndex((item) => item.id === untrack(highlighted));
      const index =
        where === 'first'
          ? 0
          : where === 'last'
            ? items.length - 1
            : where === 'next'
              ? (at + 1) % items.length
              : at <= 0
                ? items.length - 1
                : at - 1;
      const item = items[index];
      highlight(item?.id);
      item?.scrollIntoView?.({ block: 'nearest' });
    },
    input,
    setInput,
    setContent,
    content,
    position,
  };
  return (
    <ComboboxContext.Provider value={state}>
      {props.children}
      {props.name !== undefined && (
        <FormValue name={props.name} value={value() ?? ''} required={props.required} disabled={props.disabled} />
      )}
    </ComboboxContext.Provider>
  );
}

/** The text field. It keeps focus; the arrows move a highlight through the list. Name it. */
function Input(props: PartProps<'input'>): Renderable {
  const combobox = useCombobox();
  const [own, rest] = splitProps(props, ['ref', 'onInput', 'onKeyDown', 'onClick']);
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.isComposing) return;
    const open = untrack(combobox.open);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      combobox.setOpen(true);
      combobox.move(event.key === 'ArrowDown' ? 'next' : 'previous');
    } else if (event.key === 'Enter' && open && untrack(combobox.highlighted)) {
      event.preventDefault();
      document.getElementById(untrack(combobox.highlighted)!)?.click();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      // Closes first; a second Escape clears. It does not reach a dialog around it while open.
      if (open) {
        event.stopPropagation();
        combobox.setOpen(false);
      } else combobox.clear();
    } else if (event.key === 'Tab') combobox.setOpen(false);
  };
  return (
    <Polymorphic
      tag="input"
      {...rest}
      role="combobox"
      autocomplete="off"
      aria-autocomplete="list"
      aria-expanded={combobox.open() ? 'true' : 'false'}
      aria-controls={combobox.ids.content}
      aria-activedescendant={combobox.open() ? combobox.highlighted() : undefined}
      disabled={combobox.disabled()}
      prop:value={combobox.text()}
      ref={mergeRefs<HTMLElement>(own.ref as never, combobox.setInput)}
      onInput={composeHandlers(own.onInput as ((event: Event) => void) | undefined, (event: Event) => {
        const el = event.target as HTMLInputElement;
        combobox.type(el.value);
        // A parent that owns the text may have refused the change. Not while composing, which this would break.
        if (!(event as InputEvent).isComposing && el.value !== untrack(combobox.text))
          el.value = untrack(combobox.text);
      })}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, () => combobox.setOpen(true))}
      onKeyDown={composeHandlers(own.onKeyDown as ((event: KeyboardEvent) => void) | undefined, onKeyDown)}
    />
  );
}

/** The name of the field, for its list. A link to the field would give the text typed in it instead. */
function nameOf(input: HTMLElement | undefined) {
  const labels = [...((input as HTMLInputElement | undefined)?.labels ?? [])].map((label) => {
    const copy = label.cloneNode(true) as Element;
    for (const el of copy.querySelectorAll('[aria-hidden="true"]')) el.remove();
    return copy.textContent?.trim();
  });
  return {
    by: input?.getAttribute('aria-labelledby') || undefined,
    text: input?.getAttribute('aria-label') || labels.join(' ') || undefined,
  };
}

/** The list, in the page body, `hidden` while closed. */
function Content(props: PartProps<'div'>): Renderable {
  const combobox = useCombobox();
  const direction = useContext(DirectionContext);
  const [own, rest] = splitProps(props, ['ref']);
  const [element, setElement] = signal<HTMLElement | undefined>(undefined);
  const [name, setName] = signal<ReturnType<typeof nameOf>>({ by: undefined, text: undefined });
  // Once the page is there, and again at each opening: a label can come after the field, and change.
  effect(() => {
    combobox.open();
    setName(nameOf(combobox.input()));
  });
  effect(() => {
    const node = element();
    if (node) Object.assign(node.style, combobox.position.styles());
  });
  effect(() => {
    const node = element();
    if (node && combobox.open()) untrack(() => toFront(node));
  });
  return (
    <Portal>
      <Polymorphic
        tag="div"
        role="listbox"
        aria-label={name().text}
        aria-labelledby={props['aria-label'] ? undefined : name().by}
        dir={portalDir(combobox.input(), direction)}
        {...rest}
        id={combobox.ids.content}
        hidden={!combobox.open()}
        data-state={combobox.open() ? 'open' : 'closed'}
        data-placement={combobox.position.placement()}
        ref={mergeRefs<HTMLElement>(own.ref as never, combobox.setContent, setElement)}
      />
    </Portal>
  );
}

type ComboboxItemProps = PartProps<'div'> & {
  value: string;
  disabled?: boolean | undefined;
  /** What the input says once it is chosen, when the item shows more than that. */
  textValue?: string | undefined;
};

function Item(props: ComboboxItemProps): Renderable {
  const combobox = useCombobox();
  const [own, rest] = splitProps(props, [
    'value',
    'textValue',
    'disabled',
    'onClick',
    'onPointerMove',
    'onPointerDown',
    'ref',
  ]);
  const ids = createIds('option');
  let element: HTMLElement | undefined;
  return (
    <Polymorphic
      tag="div"
      role="option"
      {...rest}
      id={ids.option}
      aria-selected={combobox.value() === own.value ? 'true' : 'false'}
      aria-disabled={own.disabled ? 'true' : undefined}
      data-highlighted={combobox.highlighted() === ids.option ? '' : undefined}
      ref={mergeRefs<HTMLElement>(own.ref as never, (el) => {
        element = el;
      })}
      // Keeps focus in the input.
      onPointerDown={composeHandlers(own.onPointerDown as ((event: Event) => void) | undefined, (event: Event) =>
        event.preventDefault(),
      )}
      onPointerMove={composeHandlers(own.onPointerMove as ((event: Event) => void) | undefined, () => {
        if (!own.disabled) combobox.highlight(ids.option);
      })}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, () => {
        if (!own.disabled) combobox.choose(own.value, own.textValue ?? (element?.textContent ?? own.value).trim());
      })}
    />
  );
}

/** A text field with a list of suggestions that you filter. */
export const Combobox = { Root, Input, Content, Item };
